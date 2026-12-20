import { constant, filter, flatMap, map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { Lanes, Pan } from "./types";

/**
 * The arithmetic of the endless field. Cantor's zig-zag numbers the pan in
 * row n, column m by the short diagonal d = n + m it lies on: the diagonals
 * before it hold 1 + 2 + … + d = d(d + 1)/2 pans (a triangular number), and
 * inside its diagonal (raked from row 0 down to column 0) it comes n-th.
 */

export const keyOf = ([row, column]: Pan) => `${row},${column}`;
export const panOf = (key: string): Pan => {
  const [row, column] = map(key.split(","), Number);
  return [row ?? 0, column ?? 0];
};
export const samePan = (pan: Pan | null | undefined, otherPan: Pan | null | undefined) =>
  !!pan && !!otherPan && pan[0] === otherPan[0] && pan[1] === otherPan[1];

/** The triangular number d(d + 1)/2. */
export const triangle = (diagonalIndex: number) => (diagonalIndex * (diagonalIndex + 1)) / 2;

/** The zig-zag number of ⟨n, m⟩ (before any offset). */
export const zigNumber = ([row, column]: Pan) => triangle(row + column) + row;

/** The pan that gets zig-zag number k. */
export function zigPan(zigzagNumber: number): Pan {
  const guess = Math.floor((Math.sqrt(8 * zigzagNumber + 1) - 1) / 2);
  const isTriangleBelowZigzagNumber = () => triangle(guess + 1) <= zigzagNumber;
  const isTriangleAboveZigzagNumber = () => triangle(guess) > zigzagNumber;
  const denominator = match(guess)
    .when(isTriangleBelowZigzagNumber, constant(guess + 1))
    .when(isTriangleAboveZigzagNumber, constant(guess - 1))
    .otherwise(constant(guess));
  const numerator = zigzagNumber - triangle(denominator);
  return [numerator, denominator - numerator];
}

/** The first k pans of the zig-zag order. */
export const zigPrefix = (panCount: number): Pan[] => map(range(panCount), zigPan);

/** The lane a pan lies in. */
export const laneOf = (lanes: Lanes, [row, column]: Pan) => {
  const whenShells = () => Math.max(row, column);
  return match(lanes)
    .with("free", constant(0))
    .with("rows", constant(row))
    .with("cols", constant(column))
    .with("diagonals", constant(row + column))
    .with("shells", whenShells)
    .exhaustive();
};

/** How many pans lane k holds (rows and columns never end; `free` is the whole window). */
export const laneSize = (lanes: Lanes, laneIndex: number, window: number) =>
  match(lanes)
    .with("free", constant(window))
    .with("rows", "cols", constant(Infinity))
    .with("diagonals", constant(laneIndex + 1))
    .with("shells", constant(2 * laneIndex + 1))
    .exhaustive();

export const endless = (lanes: Lanes) => lanes === "rows" || lanes === "cols";

/** Every pan of the visible window, row by row. */
export const windowPans = (rows: number, columns: number): Pan[] => {
  const createWindowPan = (row: number) => {
    const createRowPan = (index: number): Pan => [row, index];
    return map(range(columns), createRowPan);
  };
  return flatMap(range(rows), createWindowPan);
};

/** The pans of lane k inside the window. */
export const lanePans = (lanes: Lanes, laneIndex: number, rows: number, columns: number) => {
  const isPanInLane = (pan: Pan) => laneOf(lanes, pan) === laneIndex;
  return filter(windowPans(rows, columns), isPanInLane);
};

/** The pan just past the window's edge along an endless lane 0 (where the row or column walks on). */
export const edgeGhost = (lanes: Lanes, rows: number, columns: number): Pan =>
  lanes === "cols" ? [rows, 0] : [0, columns];

/** The first pan an endless lane 0 never lets anyone reach. */
export const missedPan = (lanes: Lanes): Pan => (lanes === "cols" ? [0, 1] : [1, 0]);
