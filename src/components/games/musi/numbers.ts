import { match } from "ts-pattern";
import { constant } from "lodash-es";
/**
 * Exact fractions for the game (small numbers only): a value is a pair
 * [n, d] with d > 0 in lowest terms, so equal values have equal pairs.
 */

export type Rational = readonly [number, number];

export const greatestCommonDivisor = (first: number, second: number): number =>
  second === 0 ? Math.abs(first) : greatestCommonDivisor(second, first % second);

/** Lowest terms with a positive denominator (0 is [0, 1]). */
export function normalized(fraction: readonly [number, number]): Rational {
  const sign = fraction[1] < 0 ? -1 : 1;
  const divisor = greatestCommonDivisor(fraction[0], fraction[1]) || 1;
  return [(sign * fraction[0]) / divisor + 0, Math.abs(fraction[1]) / divisor];
}

export const qadd = (rational: Rational, otherRational: Rational): Rational =>
  normalized([rational[0] * otherRational[1] + otherRational[0] * rational[1], rational[1] * otherRational[1]]);
export const qmul = (rational: Rational, otherRational: Rational): Rational =>
  normalized([rational[0] * otherRational[0], rational[1] * otherRational[1]]);
export const qneg = (rational: Rational): Rational => normalized([-rational[0], rational[1]]);
export const compareRationals = (rational: Rational, otherRational: Rational) =>
  Math.sign(rational[0] * otherRational[1] - otherRational[0] * rational[1]);
export const qeq = (rational: Rational, otherRational: Rational) => compareRationals(rational, otherRational) === 0;
export const isInteger = (rational: Rational) => normalized(rational)[1] === 1;

/** The largest whole r with r² ≤ n (n ≥ 0, below 2⁵³). */
export function integerSquareRoot(radicand: number): number {
  const estimate = Math.floor(Math.sqrt(radicand));
  const down = (candidate: number): number => (candidate * candidate > radicand ? down(candidate - 1) : candidate);
  const up = (candidate: number): number =>
    (candidate + 1) * (candidate + 1) <= radicand ? up(candidate + 1) : candidate;
  return up(down(estimate));
}

/** A whole number with a true minus sign. */
export const showInteger = (integer: number) => (integer < 0 ? `−${-integer}` : String(integer));

/** A fraction as written on a sign: "3/4", "−1/8", or a whole number. */
export const showFraction = (rational: Rational) =>
  rational[1] === 1 ? showInteger(rational[0]) : `${showInteger(rational[0])}/${rational[1]}`;

/** Number of decimal places that write q exactly (null when it never ends). */
export function places(rational: Rational): number | null {
  const strip = (denominator: number, placeCount: number): number | null => {
    const whenDivisibleByTen = () => strip(denominator / 10, placeCount + 1);
    const whenDivisibleByTwo = () => strip(denominator / 2, placeCount + 1);
    const whenDivisibleByFive = () => strip(denominator / 5, placeCount + 1);
    return match(denominator)
      .when(constant(denominator === 1), constant(placeCount))
      .when(constant(denominator % 10 === 0), whenDivisibleByTen)
      .when(constant(denominator % 2 === 0), whenDivisibleByTwo)
      .when(constant(denominator % 5 === 0), whenDivisibleByFive)
      .otherwise(constant(null));
  };
  return strip(normalized(rational)[1], 0);
}

/** A whole count of 10^-k written with a decimal comma: 141, 2 → "1,41". */
export function showDigits(units: number, placeCount: number) {
  const isNegative = units < 0;
  const digits = String(Math.abs(units)).padStart(placeCount + 1, "0");
  const body =
    placeCount === 0
      ? digits
      : `${digits.slice(0, digits.length - placeCount)},${digits.slice(digits.length - placeCount)}`;
  return isNegative ? `−${body}` : body;
}

/** A terminating fraction with a decimal comma, at least `min` places: 7/5 → "1,4". */
export function showDecimal(rational: Rational, min = 0) {
  const placeCount = Math.max(min, places(rational) ?? 6);
  return showDigits(Math.round((rational[0] * 10 ** placeCount) / rational[1]), placeCount);
}
