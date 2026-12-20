import type { Pair } from "./types";
import { z } from "./rules-helpers";

export const greatestCommonDivisor = (x: number, y: number): number =>
  y === 0 ? Math.abs(x) : greatestCommonDivisor(y, x % y);

/** ⟨a, b⟩ ∽ ⟨c, d⟩ iff a × d = b × c. */
export const same = (pair: Pair, otherPair: Pair) => pair[0] * otherPair[1] === pair[1] * otherPair[0];

export const add = (pair: Pair, otherPair: Pair): Pair => [
  pair[0] * otherPair[1] + pair[1] * otherPair[0],
  pair[1] * otherPair[1],
];

export const multiply = (pair: Pair, otherPair: Pair): Pair => [pair[0] * otherPair[0], pair[1] * otherPair[1]];

/** s − r, as s + ⟨−a, b⟩: [c·b − d·a, d·b]. */
export const sub = (pair: Pair, otherPair: Pair): Pair => add(pair, [z(-otherPair[0]), otherPair[1]]);

/** The same blend written with positive water: ⟨−i, −j⟩ ∽ ⟨i, j⟩. */
export const upright = (pair: Pair): Pair => (pair[1] < 0 ? [z(-pair[0]), -pair[1]] : pair);

/** r ≤ s iff s − r can be written with leaves ≥ 0 and water > 0. */
export const lessOrEqual = (pair: Pair, otherPair: Pair) => upright(sub(otherPair, pair))[0] >= 0;
