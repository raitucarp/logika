import { map, max, range, sortBy } from "lodash-es";
import { parseFrac, valueOf } from "./frac";
import type { RulerWindow } from "./rounds";

/**
 * How long the ruler must be so that, in every window the level shows,
 * neighbouring marks keep click targets at least `HIT` wide and labels on
 * the same row (every other mark) never touch.
 */

export const HIT = 0.75;
const GAP = 0.18;

export function windowNeed(win: RulerWindow, width: (id: string) => number, k: number) {
  const span = win.hi - win.lo;
  const sorted = sortBy(win.marks, (id) => valueOf(parseFrac(id)));
  const vs = map(sorted, (id) => valueOf(parseFrac(id)));
  const near = map(range(sorted.length - 1), (i) => (HIT * span) / Math.max(1e-12, vs[i + 1] - vs[i]));
  const rows = map(range(sorted.length - 2), (i) => (((width(sorted[i]) + width(sorted[i + 2])) * k) / 2 + GAP) * span / Math.max(1e-12, vs[i + 2] - vs[i]));
  return max([...near, ...rows, 0]) ?? 0;
}

export const rulerNeed = (windows: RulerWindow[], width: (id: string) => number, k: number) => max(map(windows, (w) => windowNeed(w, width, k))) ?? 0;
