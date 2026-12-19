import { isqrt, norm, showDigits, type Q } from "./numbers";

/**
 * Two ways to hold the same real √s (s not a square), with two different
 * procedures for the one question asked here, "is the fraction x below it?".
 * As a cut, √s is the set of fractions p with p < 0 or p² < s: x is below
 * √s exactly when x belongs to that set. As a decimal, √s is the endless
 * expansion 1,41421…: x (a terminating decimal) is below it when, written to
 * the same places, its digits are at most the expansion's first digits.
 */

const PLACES = 6;

/** Is x in the cut of √s? */
export const cutHas = (s: number, rational: Q) => rational[0] < 0 || rational[0] * rational[0] < s * rational[1] * rational[1];

/** The expansion of √s cut after k places, as a whole count of 10^-k. */
export const rootUnits = (s: number, k: number) => isqrt(s * 10 ** (2 * k));

/** Is x below √s by comparing decimal digits (x must end within six places)? */
export const decimalBelow = (s: number, rational: Q) => Math.round((rational[0] * 10 ** PLACES) / rational[1]) <= rootUnits(s, PLACES);

/** The first digits of √s, e.g. "1,41421". */
export const rootText = (s: number, k = 5) => showDigits(rootUnits(s, k), k);

/** The highest mark of 10^-exp below √s, e.g. 141/100 for s = 2, exp = 2. */
export const bestMark = (s: number, exp: number): Q => norm([rootUnits(s, exp), 10 ** exp]);
