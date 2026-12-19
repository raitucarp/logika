import { compact, every, flatMap, map, max, min, some } from "lodash-es";

/**
 * Screen rectangles (x right, y up) of the phone layout. `w` runs along the
 * text, `h` across it; `rot` turns the text counter-clockwise (a tilted sign
 * lies along an isometric edge).
 */

export interface Rect {
  readonly cx: number;
  readonly cy: number;
  readonly w: number;
  readonly h: number;
  readonly rot?: number;
}

export interface Box {
  readonly sx0: number;
  readonly sx1: number;
  readonly sy0: number;
  readonly sy1: number;
}

interface Pt {
  readonly x: number;
  readonly y: number;
}

export const rect = (cx: number, cy: number, width: number, height: number, rotation = 0): Rect => ({ cx, cy, w: width, h: height, rot: rotation });

/** Unit vectors along and across the text. */
const axes = ({ rot }: Rect): [Pt, Pt] => {
  const [c, s] = [Math.cos(rot ?? 0), Math.sin(rot ?? 0)];
  return [
    { x: c, y: s },
    { x: -s, y: c },
  ];
};

export const cornersOf = (rect: Rect): Pt[] => {
  const { cx, cy } = rect;
  const [t, n] = axes(rect);
  return map(
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ],
    ([a, b]) => ({ x: cx + (a * rect.w * t.x + b * rect.h * n.x) / 2, y: cy + (a * rect.w * t.y + b * rect.h * n.y) / 2 })
  );
};

/** Screen bounds of a rectangle. */
export function boundsOf(rect: Rect): Box {
  const { rot, cx, cy } = rect;
  if (!rot) return { sx0: cx - rect.w / 2, sx1: cx + rect.w / 2, sy0: cy - rect.h / 2, sy1: cy + rect.h / 2 };
  const corners = cornersOf(rect);
  return { sx0: min(map(corners, "x")) ?? cx, sx1: max(map(corners, "x")) ?? cx, sy0: min(map(corners, "y")) ?? cy, sy1: max(map(corners, "y")) ?? cy };
}

export const point = (x: number, y: number): Rect => rect(x, y, 0, 0);

/**
 * Extent along the other axis of the part of a (possibly tilted) rectangle
 * inside the band lo ≤ x ≤ hi (`axis` "x") or lo ≤ y ≤ hi (`axis` "y");
 * null when it misses the band.
 */
export function clipSpan(rect: Rect, axis: "x" | "y", lo: number, hi: number): [number, number] | null {
  const corners = cornersOf(rect);
  const [on, off] = axis === "x" ? (["x", "y"] as const) : (["y", "x"] as const);
  const inside = corners.filter((point) => point[on] >= lo && point[on] <= hi).map((point) => point[off]);
  const cuts = flatMap(corners, (point, index) => {
    const currentPoint = corners[(index + 1) % 4];
    return flatMap([lo, hi], (c) => {
      const t = (c - point[on]) / (currentPoint[on] - point[on]);
      return currentPoint[on] !== point[on] && t >= 0 && t <= 1 ? [point[off] + t * (currentPoint[off] - point[off])] : [];
    });
  });
  const all = [...inside, ...cuts];
  return all.length ? [min(all) ?? 0, max(all) ?? 0] : null;
}

/** Spans (along y) of the rectangles' parts above or below [x0, x1]. */
export const across = (rs: Rect[], x0: number, x1: number) => compact(map(rs, (rect) => clipSpan(rect, "x", x0, x1)));
/** Spans (along x) of the rectangles' parts level with [y0, y1]. */
export const level = (rs: Rect[], y0: number, y1: number) => compact(map(rs, (rect) => clipSpan(rect, "y", y0, y1)));

export const boxOf = (bs: Box[]): Box => ({
  sx0: min(map(bs, "sx0")) ?? -5,
  sx1: max(map(bs, "sx1")) ?? 5,
  sy0: min(map(bs, "sy0")) ?? -3,
  sy1: max(map(bs, "sy1")) ?? 3,
});

/** Do two (possibly tilted) rectangles overlap by more than `slack`? Separating-axis test. */
export function overlaps(rect: Rect, otherRect: Rect, slack = 0.01) {
  const [ca, cb] = [cornersOf(rect), cornersOf(otherRect)];
  const separated = (axis: Pt) => {
    const pa = map(ca, ({ x, y }) => x * axis.x + y * axis.y);
    const pb = map(cb, ({ x, y }) => x * axis.x + y * axis.y);
    return (max(pa) ?? 0) <= (min(pb) ?? 0) + slack || (max(pb) ?? 0) <= (min(pa) ?? 0) + slack;
  };
  return !some([...axes(rect), ...axes(otherRect)], separated) && every([rect, otherRect], ({ w, h }) => w > 0 && h > 0);
}
