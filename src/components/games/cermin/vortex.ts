import { flatMap, map, minBy, range, reduce } from "lodash-es";
import { bandsFor, screenBox, spriteRect, toScreen, type ScreenBox, type ScreenPoint, type View } from "./frame";
import { VORTEX_R, WALL_RIM } from "./hall";
import type { SceneHandles } from "./scene";
import type { Spec } from "./types";

/**
 * The mirror vortex is scenery: it hangs in the plane just behind the back
 * corner (so everything in the hall stands in front of it) and is moved and
 * sized for each layout to a spot of the canvas's free band that nothing
 * else uses: above the walls (or beside the hall), clear of the rule table,
 * the cabinets wherever they may stand, the fruits, lamp, stone, trees and
 * every word. It stays as near the back corner as it can, and hides when
 * no spot is left.
 */

const S2 = Math.SQRT2;
const S6 = Math.sqrt(6);
/** The plane x + z = DEPTH lies behind both back walls. */
const DEPTH = -1.44;
/** Sizes tried, largest first. */
const SCALES = [1, 0.85, 0.7, 0.55, 0.45];
/** Screen height of the hoops per unit of their radius (they face the viewer across the floor). */
const TILT = 2 / S6;
/** Search step and air kept around the vortex (screen units). */
const STEP = 0.1;
const AIR = 0.12;
/** How far the vortex may sink behind the walls' rim (screen units), as it did at the back corner. */
const SINK = 0.45;

const hits = ({ sx0, sx1, sy0, sy1 }: ScreenBox, otherBox: ScreenBox) => sx0 < otherBox.sx1 && otherBox.sx0 < sx1 && sy0 < otherBox.sy1 && otherBox.sy0 < sy1;
const grow = ({ sx0, sx1, sy0, sy1 }: ScreenBox, d: number): ScreenBox => ({ sx0: sx0 - d, sx1: sx1 + d, sy0: sy0 - d, sy1: sy1 + d });

const mapAt = (at: ScreenPoint | undefined, s: number) => (at ? { s, at } : undefined);

export function createVortex(spec: Spec, scene: SceneHandles, homeBoxes: () => ScreenBox[]) {
  const { hall, items, lamp, stone, spots, cabinets } = scene;
  const [cols, rows] = spec.size;
  const group = hall.vortex;
  const home = toScreen(group.position.clone());
  /** The walls' rim seen from the front: highest at the back corner, ending at the hall's left and right corners. */
  const rim = { left: -(rows + 0.86) / S2, right: (cols + 0.86) / S2 };
  const rimAt = (sx: number) => (2 * WALL_RIM + 1.72 - S2 * Math.abs(sx)) / S6;
  /** Whether a box sits on the hall itself (below the rim) rather than above it or beside it. */
  const onHall = ({ sx1, sx0, sy0 }: ScreenBox) => sx1 > rim.left && sx0 < rim.right && sy0 < rimAt(Math.max(sx0, Math.min(sx1, 0))) - SINK;

  /** Everything the vortex keeps clear of, besides the hall itself. */
  const obstacles = (table: ScreenBox) => [
    table,
    ...homeBoxes(),
    ...map([...items.values(), lamp, stone, ...spots], ({ group }) => screenBox([group])),
    ...map(hall.trees, (tree) => screenBox([tree])),
    ...map(hall.texts, (text) => screenBox([text])),
    ...map([...cabinets.values()], ({ plaque }) => {
      const [a, b] = spriteRect(plaque.badge);
      return { sx0: a.sx, sx1: b.sx, sy0: a.sy, sy1: b.sy };
    }),
  ];

  /** Moves the vortex for a layout: `view` on a `w` × `h` canvas with the rule table at `table`. */
  const place = ({ hh, mid, ppu }: View, table: ScreenBox, width: number, height: number) => {
    const { top, bottom } = bandsFor(width, height);
    const halfW = (hh * width) / height;
    const band = { sx0: mid.sx - halfW, sx1: mid.sx + halfW, sy0: mid.sy - hh + bottom / ppu, sy1: mid.sy + hh - top / ppu };
    const blocked = map(obstacles(table), (obstacle) => grow(obstacle, AIR));
    const spot = (s: number) => {
      const rx = VORTEX_R * s;
      const ry = VORTEX_R * TILT * s;
      const xs = range(band.sx0 + rx + AIR, band.sx1 - rx - AIR, STEP);
      const ys = range(band.sy0 + ry + AIR, band.sy1 - ry - AIR, STEP);
      const free = flatMap(xs, (sx) => map(ys, (sy) => ({ sx, sy }))).filter(({ sx, sy }) => {
        const b = { sx0: sx - rx, sx1: sx + rx, sy0: sy - ry, sy1: sy + ry };
        return !onHall(b) && !blocked.some((box) => hits(b, box));
      });
      return minBy(free, ({ sx, sy }) => Math.hypot(sx - home.sx, sy - home.sy));
    };
    const found = reduce(SCALES, (acc: { readonly s: number; readonly at: ScreenPoint } | undefined, s) => acc ?? mapAt(spot(s), s), undefined);
    group.visible = !!found;
    if (!found) return;
    const { sx, sy } = found.at;
    group.position.set((S2 * sx + DEPTH) / 2, (S6 * sy + DEPTH) / 2, (DEPTH - S2 * sx) / 2);
    group.scale.setScalar(found.s);
  };

  return { place };
}
