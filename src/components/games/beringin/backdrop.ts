import { find, flatMap, map, max, min, range, reduce, sortBy } from "lodash-es";
import { match } from "ts-pattern";
import { viewOf } from "./frame";
import { bandsOf, type ScreenBox, type Shape } from "./look";
import { SX, SZ, type Rect } from "./tall-parts";
import { meets } from "./tall-tree";

/**
 * Where the backdrop stands: two rumah bolon and two trees on the grass
 * behind the banyan. Each one stands whole in the part of the yard that every
 * canvas of the shape shows between the HUD and the buttons, clear of every
 * name, bud, tray and the papan; one that finds no such spot is left out
 * rather than shown cut by the canvas edge or under the HUD.
 */

export type Prop = { kind: "house" | "tree"; x: number; z: number };

/** Roof ridge of a rumah bolon, and the height of a backdrop tree. */
export const HOUSE_TOP = 1.92;
export const TREE_H = 1.15;
const DEPTHS = [-1, -0.7, -1.3];

/** Screen rect of a prop standing at (x, z). */
const rectOf = (p: Prop): Rect =>
  match(p.kind)
    .with("house", () => ({ x0: p.x - 0.75, x1: p.x + 0.75, y0: -SZ * (p.z + 0.35), y1: SX * HOUSE_TOP - SZ * (p.z - 0.35), text: true, what: "house" }))
    .otherwise(() => ({ x0: p.x - 0.42, x1: p.x + 0.42, y0: -SZ * (p.z + 0.42), y1: SX * TREE_H - SZ * (p.z - 0.42), text: true, what: "tree" }));

/** Canvases (CSS px) each shape is shown on, from the narrowest to the widest. */
const CANVASES: Record<Shape, [number, number][]> = {
  phone: [[341, 427], [341, 512], [375, 812], [430, 932]],
  tablet: [[600, 900], [709, 887], [820, 1000], [834, 1112]],
  wide: [[880, 790], [960, 600], [1218, 685], [1920, 1080]],
};

/** Screen area every canvas of the shape shows between the HUD band and the button band. */
export function seenBy(box: ScreenBox, shape: Shape): ScreenBox {
  const areas = map(CANVASES[shape], ([w, h]) => {
    const v = viewOf(box, w, h);
    const [cx, cy] = [(box.sx0 + box.sx1) / 2, (box.sy0 + box.sy1) / 2 + v.lift];
    const { top, bottom } = bandsOf(w, h);
    return { sx0: cx - v.real * (w / h), sx1: cx + v.real * (w / h), sy0: cy - v.real * (1 - 2 * bottom), sy1: cy + v.real * (1 - 2 * top) };
  });
  return { sx0: max(map(areas, "sx0")) ?? box.sx0, sx1: min(map(areas, "sx1")) ?? box.sx1, sy0: max(map(areas, "sy0")) ?? box.sy0, sy1: min(map(areas, "sy1")) ?? box.sy1 };
}

const inside = (r: Rect, b: ScreenBox) => r.x0 >= b.sx0 && r.x1 <= b.sx1 && r.y0 >= b.sy0 && r.y1 <= b.sy1;

/** Backdrop props standing whole inside `box` (the area every canvas shows) and clear of `rects`. */
export function backdropOf(rects: Rect[], box: ScreenBox): Prop[] {
  const xs = range(box.sx0 + 0.75, box.sx1 - 0.74, 0.25);
  // Houses look for room from the left, trees from the right.
  const spots = (kind: Prop["kind"]) =>
    sortBy(
      flatMap(DEPTHS, (z, d) => map(xs, (x) => ({ kind, x, z, rank: d * 0.01 + (kind === "house" ? x : -x) }))),
      "rank"
    );
  return reduce(
    ["house", "house", "tree", "tree"] as const,
    (placed: Prop[], kind) => {
      // Buds and twigs stand in front of the backdrop; names, chips, the tray and the papan must stay clear of it.
      const taken = [...rects.filter((r) => r.text || r.what !== "bud"), ...map(placed, rectOf)];
      const spot = find(spots(kind), (p) => inside(rectOf(p), box) && !taken.some((r) => meets(r, rectOf(p), 0.06)));
      return spot ? [...placed, { kind, x: spot.x, z: spot.z }] : placed;
    },
    []
  );
}
