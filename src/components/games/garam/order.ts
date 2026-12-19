import { filter, flatMap, map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { Lanes, Pan } from "./types";

/**
 * The arithmetic of the endless field. Cantor's zig-zag numbers the pan in
 * row n, column m by the short diagonal d = n + m it lies on: the diagonals
 * before it hold 1 + 2 + … + d = d(d + 1)/2 pans (a triangular number), and
 * inside its diagonal (raked from row 0 down to column 0) it comes n-th.
 */

export const keyOf = ([n, m]: Pan) => `${n},${m}`;
export const panOf = (key: string): Pan => {
  const [n, m] = map(key.split(","), Number);
  return [n ?? 0, m ?? 0];
};
export const samePan = (pan: Pan | null | undefined, otherPan: Pan | null | undefined) => !!pan && !!otherPan && pan[0] === otherPan[0] && pan[1] === otherPan[1];

/** The triangular number d(d + 1)/2. */
export const tri = (d: number) => (d * (d + 1)) / 2;

/** The zig-zag number of ⟨n, m⟩ (before any offset). */
export const zigNumber = ([n, m]: Pan) => tri(n + m) + n;

/** The pan that gets zig-zag number k. */
export function zigPan(k: number): Pan {
  const guess = Math.floor((Math.sqrt(8 * k + 1) - 1) / 2);
  const d = match(guess)
    .when(() => tri(guess + 1) <= k, () => guess + 1)
    .when(() => tri(guess) > k, () => guess - 1)
    .otherwise(() => guess);
  const n = k - tri(d);
  return [n, d - n];
}

/** The first k pans of the zig-zag order. */
export const zigPrefix = (k: number): Pan[] => map(range(k), zigPan);

/** The lane a pan lies in. */
export const laneOf = (lanes: Lanes, [n, m]: Pan) =>
  match(lanes)
    .with("free", () => 0)
    .with("rows", () => n)
    .with("cols", () => m)
    .with("diagonals", () => n + m)
    .with("shells", () => Math.max(n, m))
    .exhaustive();

/** How many pans lane k holds (rows and columns never end; `free` is the whole window). */
export const laneSize = (lanes: Lanes, k: number, window: number) =>
  match(lanes)
    .with("free", () => window)
    .with("rows", "cols", () => Infinity)
    .with("diagonals", () => k + 1)
    .with("shells", () => 2 * k + 1)
    .exhaustive();

export const endless = (lanes: Lanes) => lanes === "rows" || lanes === "cols";

/** Every pan of the visible window, row by row. */
export const windowPans = (rows: number, cols: number): Pan[] => flatMap(range(rows), (n) => map(range(cols), (m): Pan => [n, m]));

/** The pans of lane k inside the window. */
export const lanePans = (lanes: Lanes, k: number, rows: number, cols: number) =>
  filter(windowPans(rows, cols), (pan) => laneOf(lanes, pan) === k);

/** The pan just past the window's edge along an endless lane 0 (where the row or column walks on). */
export const edgeGhost = (lanes: Lanes, rows: number, cols: number): Pan => (lanes === "cols" ? [rows, 0] : [0, cols]);

/** The first pan an endless lane 0 never lets anyone reach. */
export const missedPan = (lanes: Lanes): Pan => (lanes === "cols" ? [0, 1] : [1, 0]);
