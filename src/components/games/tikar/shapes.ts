import { compact, every, flatMap, map, max, min, some } from "lodash-es";

/**
 * Screen rectangles (x right, y up) of the phone layout. `w` runs along the
 * text, `h` across it; `rot` turns the text counter-clockwise (a tilted sign
 * lies along an isometric edge).
 */

export interface Rect {
  cx: number;
  cy: number;
  w: number;
  h: number;
  rot?: number;
}

export interface Box {
  sx0: number;
  sx1: number;
  sy0: number;
  sy1: number;
}

interface Pt {
  x: number;
  y: number;
}

export const rect = (cx: number, cy: number, w: number, h: number, rot = 0): Rect => ({ cx, cy, w, h, rot });

/** Unit vectors along and across the text. */
const axes = (r: Rect): [Pt, Pt] => {
  const [c, s] = [Math.cos(r.rot ?? 0), Math.sin(r.rot ?? 0)];
  return [
    { x: c, y: s },
    { x: -s, y: c },
  ];
};

export const cornersOf = (r: Rect): Pt[] => {
  const [t, n] = axes(r);
  return map(
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ],
    ([a, b]) => ({ x: r.cx + (a * r.w * t.x + b * r.h * n.x) / 2, y: r.cy + (a * r.w * t.y + b * r.h * n.y) / 2 })
  );
};

/** Screen bounds of a rectangle. */
export function boundsOf(r: Rect): Box {
  if (!r.rot) return { sx0: r.cx - r.w / 2, sx1: r.cx + r.w / 2, sy0: r.cy - r.h / 2, sy1: r.cy + r.h / 2 };
  const cs = cornersOf(r);
  return { sx0: min(map(cs, "x")) ?? r.cx, sx1: max(map(cs, "x")) ?? r.cx, sy0: min(map(cs, "y")) ?? r.cy, sy1: max(map(cs, "y")) ?? r.cy };
}

export const point = (x: number, y: number): Rect => rect(x, y, 0, 0);

/**
 * Extent along the other axis of the part of a (possibly tilted) rectangle
 * inside the band lo ≤ x ≤ hi (`axis` "x") or lo ≤ y ≤ hi (`axis` "y");
 * null when it misses the band.
 */
export function clipSpan(r: Rect, axis: "x" | "y", lo: number, hi: number): [number, number] | null {
  const cs = cornersOf(r);
  const [on, off] = axis === "x" ? (["x", "y"] as const) : (["y", "x"] as const);
  const inside = cs.filter((p) => p[on] >= lo && p[on] <= hi).map((p) => p[off]);
  const cuts = flatMap(cs, (a, k) => {
    const b = cs[(k + 1) % 4];
    return flatMap([lo, hi], (c) => {
      const t = (c - a[on]) / (b[on] - a[on]);
      return b[on] !== a[on] && t >= 0 && t <= 1 ? [a[off] + t * (b[off] - a[off])] : [];
    });
  });
  const all = [...inside, ...cuts];
  return all.length ? [min(all) ?? 0, max(all) ?? 0] : null;
}

/** Spans (along y) of the rectangles' parts above or below [x0, x1]. */
export const across = (rs: Rect[], x0: number, x1: number) => compact(map(rs, (r) => clipSpan(r, "x", x0, x1)));
/** Spans (along x) of the rectangles' parts level with [y0, y1]. */
export const level = (rs: Rect[], y0: number, y1: number) => compact(map(rs, (r) => clipSpan(r, "y", y0, y1)));

export const boxOf = (bs: Box[]): Box => ({
  sx0: min(map(bs, "sx0")) ?? -5,
  sx1: max(map(bs, "sx1")) ?? 5,
  sy0: min(map(bs, "sy0")) ?? -3,
  sy1: max(map(bs, "sy1")) ?? 3,
});

/** Do two (possibly tilted) rectangles overlap by more than `slack`? Separating-axis test. */
export function overlaps(a: Rect, b: Rect, slack = 0.01) {
  const [ca, cb] = [cornersOf(a), cornersOf(b)];
  const separated = (axis: Pt) => {
    const pa = map(ca, (p) => p.x * axis.x + p.y * axis.y);
    const pb = map(cb, (p) => p.x * axis.x + p.y * axis.y);
    return (max(pa) ?? 0) <= (min(pb) ?? 0) + slack || (max(pb) ?? 0) <= (min(pa) ?? 0) + slack;
  };
  return !some([...axes(a), ...axes(b)], separated) && every([a, b], (r) => r.w > 0 && r.h > 0);
}
