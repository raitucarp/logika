import * as THREE from "three";
import { filter, find, flatMap, map, max, min, minBy, reduce, sum } from "lodash-es";
import type { HarbourView } from "./harbour";
import { toScreen, type ScreenBox } from "./frame";
import { LOOP_R, TEXT } from "./layout";

/**
 * Hangs the signs so none covers an island or another sign: each season
 * sign on its lane (moved along it or nudged up or down when needed), and
 * each harbour's name and tag above its island, or below it, or moved
 * sideways, whichever is clear first (a neighbour right behind it,
 * typically). Works in screen units, so it holds at any zoom.
 */

/** A season sign to place: its lane's key and where on screen the lane passes at each of `ALONG`. */
export interface SeasonSign {
  readonly key: string;
  readonly at: { readonly sx: number; readonly sy: number }[];
}

/** Where a season sign hangs: how far along its lane, how far up (screen units), and the room it takes. */
export interface SignSpot {
  readonly key: string;
  readonly t: number;
  readonly lift: number;
  readonly box: ScreenBox;
  readonly cost: number;
}

/** Points along a lane a season sign may sit at, in order of preference. */
export const ALONG = [0.5, 0.35, 0.65];

/** Above / below the island, and sideways by this many half stack widths, in order of preference. */
const SPOTS = flatMap([0, 1, -1, 2, -2, 0.5, -0.5], (k): [boolean, number][] => [[false, k], [true, k]]);
const LIFTS = [0, 1, -1, 2, -2];

/** Screen box of an island body (sand ring up to the roof). */
export const islandBox = ({ group }: HarbourView): ScreenBox => {
  const point = toScreen(group.position);
  return { sx0: point.sx - 0.52, sx1: point.sx + 0.52, sy0: point.sy - 0.36, sy1: point.sy + 0.62 };
};

/** Screen box of a sign at full size (also while the islands still rise at the start). */
export const signBox = ({ group }: HarbourView, { position, scale }: THREE.Sprite): ScreenBox => {
  const point = toScreen(group.position.clone().add(position));
  return { sx0: point.sx - scale.x / 2, sx1: point.sx + scale.x / 2, sy0: point.sy - scale.y / 2, sy1: point.sy + scale.y / 2 };
};

const signsOf = ({ signs, flags }: HarbourView, hasFlags: boolean) => (hasFlags ? [...signs(), ...flags] : signs());

export const unionBox = (boxes: ScreenBox[]): ScreenBox => ({
  sx0: min(map(boxes, "sx0")) ?? -5,
  sx1: max(map(boxes, "sx1")) ?? 5,
  sy0: min(map(boxes, "sy0")) ?? -3,
  sy1: max(map(boxes, "sy1")) ?? 3,
});

/**
 * Screen box a harbour may ever cover: its island, the circuit round it,
 * its signs (with the V flags when the level shows them) and room for the
 * hover sign over them (not on tall, touch-sized screens).
 */
export const harbourBox = (harbourView: HarbourView, ui: number, hasFlags: boolean, isHovered: boolean): ScreenBox => {
  const point = toScreen(harbourView.group.position);
  const signs = unionBox(map(signsOf(harbourView, hasFlags), (sprite) => signBox(harbourView, sprite)));
  const top = Math.max(signs.sy1, point.sy + 0.62);
  const room = { sx0: point.sx - ui, sx1: point.sx + ui, sy0: top, sy1: top + (isHovered ? TEXT.hover + 0.06 : 0) * ui };
  const loop = { sx0: point.sx - LOOP_R, sx1: point.sx + LOOP_R, sy0: point.sy - LOOP_R / Math.sqrt(3), sy1: point.sy + LOOP_R / Math.sqrt(3) };
  return unionBox([islandBox(harbourView), signs, room, loop]);
};

const overlap = ({ sx1, sx0, sy1, sy0 }: ScreenBox, otherBox: ScreenBox) =>
  Math.max(0, Math.min(sx1, otherBox.sx1) - Math.max(sx0, otherBox.sx0)) * Math.max(0, Math.min(sy1, otherBox.sy1) - Math.max(sy0, otherBox.sy0));

const costOf = (mine: ScreenBox[], others: ScreenBox[]) => sum(flatMap(mine, (box) => map(others, (other) => overlap(box, other))));

/** Places the signs at text scale `ui` (smaller names and broken tags on a `tall` screen) and returns the season signs' spots. */
export function placeSigns(harbours: HarbourView[], ui: number, isTall: boolean, hasFlags: boolean, seasons: SeasonSign[]) {
  const islands = map(harbours, islandBox);
  const [hw, hh] = [0.75 * ui, (TEXT.sign / 2 + 0.03) * ui];
  /** Each season sign at its first clear spot (or the least covered one). */
  const placeSeasons = (avoid: ScreenBox[]) =>
    reduce(
      seasons,
      (done: SignSpot[], seasonSign) => {
        const others = [...avoid, ...map(done, "box")];
        const tries = flatMap(LIFTS, (k) =>
          map(seasonSign.at, ({ sx, sy }, index): SignSpot => {
            const lift = k * (hh + 0.4);
            const box = { sx0: sx - hw, sx1: sx + hw, sy0: sy + lift - hh, sy1: sy + lift + hh };
            return { key: seasonSign.key, t: ALONG[index], lift, box, cost: costOf([box], others) };
          })
        );
        return [...done, find(tries, ({ cost }) => cost === 0) ?? minBy(tries, "cost") ?? tries[0]];
      },
      []
    );
  /** Each harbour's signs at their first clear spot (or the least covered one); returns the boxes and what they cover. */
  const placeStacks = (avoid: ScreenBox[]) =>
    reduce(
      harbours,
      (acc: { readonly boxes: ScreenBox[]; readonly cost: number }, harbourView, index) => {
        const { setUi } = harbourView;
        const others = [...filter(islands, (_, islandIndex) => islandIndex !== index), ...avoid, ...acc.boxes];
        setUi(ui, false, 0, isTall);
        const mine = unionBox(map(signsOf(harbourView, hasFlags), (sprite) => signBox(harbourView, sprite)));
        const half = (mine.sx1 - mine.sx0) / 2;
        const tries = map(SPOTS, ([isBelow, k]) => {
          setUi(ui, isBelow, k * half, isTall);
          const boxes = map(signsOf(harbourView, hasFlags), (sprite) => signBox(harbourView, sprite));
          return { isBelow, shift: k * half, boxes, cost: costOf(boxes, others) };
        });
        const best = find(tries, ({ cost }) => cost === 0) ?? minBy(tries, "cost") ?? tries[0];
        setUi(ui, best.isBelow, best.shift, isTall);
        return { boxes: [...acc.boxes, ...best.boxes], cost: acc.cost + best.cost };
      },
      { boxes: [], cost: 0 }
    );
  // Season signs first (clear of the islands), the harbour signs round them; when that leaves
  // something covered, try the other way round and keep the better one.
  const seasonsFirst = () => {
    const spots = placeSeasons(islands);
    return { spots, cost: sum(map(spots, "cost")) + placeStacks(map(spots, "box")).cost };
  };
  const first = seasonsFirst();
  if (first.cost === 0) return first.spots;
  const stacks = placeStacks([]);
  const spots = placeSeasons([...islands, ...stacks.boxes]);
  return stacks.cost + sum(map(spots, "cost")) <= first.cost ? spots : seasonsFirst().spots;
}
