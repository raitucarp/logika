import * as THREE from "three";
import { filter, find, flatMap, map, minBy, reduce, sum } from "lodash-es";
import type { HarbourView } from "./harbour-parts";
import { type ScreenBox } from "./frame";
import { TEXT } from "./layout";
import { islandBox, overlap, SeasonSign, signBox, signsOf, SignSpot, unionBox } from "./sign-boxes";

interface CreateSpotTryInput {
  screenX: number;
  screenY: number;
}

interface IsCostOfZeroInput {
  cost: number;
}

/**
 * Hangs the signs so none covers an island or another sign: each season
 * sign on its lane (moved along it or nudged up or down when needed), and
 * each harbour's name and tag above its island, or below it, or moved
 * sideways, whichever is clear first (a neighbour right behind it,
 * typically). Works in screen units, so it holds at any zoom.
 */


/** Points along a lane a season sign may sit at, in order of preference. */
export const ALONG = [0.5, 0.35, 0.65];

const createSpot = (sideShift: number): [boolean, number][] => [
  [false, sideShift],
  [true, sideShift],
];

/** Above / below the island, and sideways by this many half stack widths, in order of preference. */
const SPOTS = flatMap([0, 1, -1, 2, -2, 0.5, -0.5], createSpot);
const LIFTS = [0, 1, -1, 2, -2];

const costOf = (mine: ScreenBox[], others: ScreenBox[]) => {
  const listOverlaps = (box: ScreenBox) => {
    const measureOverlap = (other: ScreenBox) => overlap(box, other);
    return map(others, measureOverlap);
  };
  return sum(flatMap(mine, listOverlaps));
};

const isCostOfZero = ({ cost }: SignSpot) => cost === 0;
const isCostOfZeroForBest = ({ cost }: IsCostOfZeroInput) => cost === 0;

interface Accumulator {
  readonly boxes: ScreenBox[];
  readonly cost: number;
}

/** Places the signs at text scale `ui` (smaller names and broken tags on a `tall` screen) and returns the season signs' spots. */
export function placeSigns(
  harbours: HarbourView[],
  ui: number,
  isTall: boolean,
  hasFlags: boolean,
  seasons: SeasonSign[]
) {
  const islands = map(harbours, islandBox);
  const [halfWidth, halfHeight] = [0.75 * ui, (TEXT.sign / 2 + 0.03) * ui];
  /** Each season sign at its first clear spot (or the least covered one). */
  const placeSeasons = (avoid: ScreenBox[]) => {
    const accumulateSignSpots = (done: SignSpot[], seasonSign: SeasonSign) => {
      const others = [...avoid, ...map(done, "box")];
      const listSpotsAtLift = (otherLift: number) => {
        const createSpotTry = ({ screenX, screenY }: CreateSpotTryInput, index: number): SignSpot => {
          const lift = otherLift * (halfHeight + 0.4);
          const box = {
            screenX0: screenX - halfWidth,
            screenX1: screenX + halfWidth,
            screenY0: screenY + lift - halfHeight,
            screenY1: screenY + lift + halfHeight,
          };
          return { key: seasonSign.key, progress: ALONG[index], lift, box, cost: costOf([box], others) };
        };
        return map(seasonSign.at, createSpotTry);
      };
      const tries = flatMap(LIFTS, listSpotsAtLift);
      return [...done, find(tries, isCostOfZero) ?? minBy(tries, "cost") ?? tries[0]];
    };
    return reduce(seasons, accumulateSignSpots, []);
  };
  /** Each harbour's signs at their first clear spot (or the least covered one); returns the boxes and what they cover. */
  const placeStacks = (avoid: ScreenBox[]) => {
    const accumulateStacks = (accumulator: Accumulator, harbourView: HarbourView, index: number) => {
      const { setUi } = harbourView;
      const isNotIndex = (_: ScreenBox, islandIndex: number) => islandIndex !== index;
      const others = [...filter(islands, isNotIndex), ...avoid, ...accumulator.boxes];
      setUi(ui, false, 0, isTall);
      const measureSignBox = (sprite: THREE.Sprite) => signBox(harbourView, sprite);
      const mine = unionBox(map(signsOf(harbourView, hasFlags), measureSignBox));
      const half = (mine.screenX1 - mine.screenX0) / 2;
      const createStackTry = ([isBelow, sideShift]: [boolean, number]) => {
        setUi(ui, isBelow, sideShift * half, isTall);
        const createBox = (sprite: THREE.Sprite) => signBox(harbourView, sprite);
        const boxes = map(signsOf(harbourView, hasFlags), createBox);
        return { isBelow, shift: sideShift * half, boxes, cost: costOf(boxes, others) };
      };
      const tries = map(SPOTS, createStackTry);
      const best = find(tries, isCostOfZeroForBest) ?? minBy(tries, "cost") ?? tries[0];
      setUi(ui, best.isBelow, best.shift, isTall);
      return { boxes: [...accumulator.boxes, ...best.boxes], cost: accumulator.cost + best.cost };
    };
    return reduce(harbours, accumulateStacks, { boxes: [], cost: 0 });
  };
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
