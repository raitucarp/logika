import { padStart, trimEnd } from "lodash-es";

/** An exact rational n/d with d > 0 and no common factor. */
export interface Rational {
  readonly numerator: bigint;
  readonly denominator: bigint;
}

const babs = (x: bigint) => (x < 0n ? -x : x);
const greatestCommonDivisor = (first: bigint, second: bigint): bigint =>
  second === 0n ? babs(first) : greatestCommonDivisor(second, first % second);

/** n/d in lowest terms (d ≠ 0). */
export function rational(numerator: bigint | number, denominator: bigint | number = 1n): Rational {
  const bigNumerator = BigInt(numerator);
  const bigDenominator = BigInt(denominator);
  const divisor = greatestCommonDivisor(bigNumerator, bigDenominator) || 1n;
  const signFactor = bigDenominator < 0n ? -1n : 1n;
  return { numerator: (signFactor * bigNumerator) / divisor, denominator: (signFactor * bigDenominator) / divisor };
}

interface Fraction {
  readonly numerator: number;
  readonly denominator: number;
}

/** A JSON fraction {p, q}. */
export const rationalOf = (fraction: Fraction) => rational(fraction.numerator, fraction.denominator);

export const ZERO = rational(0);
export const ONE = rational(1);
export const add = ({ numerator, denominator }: Rational, otherRational: Rational) =>
  rational(
    numerator * otherRational.denominator + otherRational.numerator * denominator,
    denominator * otherRational.denominator
  );
export const sub = ({ numerator, denominator }: Rational, otherRational: Rational) =>
  rational(
    numerator * otherRational.denominator - otherRational.numerator * denominator,
    denominator * otherRational.denominator
  );
export const multiply = ({ numerator, denominator }: Rational, otherRational: Rational) =>
  rational(numerator * otherRational.numerator, denominator * otherRational.denominator);
export const divide = ({ numerator, denominator }: Rational, otherRational: Rational) =>
  rational(numerator * otherRational.denominator, denominator * otherRational.numerator);
export const absolute = ({ numerator, denominator }: Rational): Rational => ({
  numerator: babs(numerator),
  denominator,
});
export const half = ({ numerator, denominator }: Rational) => rational(numerator, denominator * 2n);
export const mid = (firstRational: Rational, secondRational: Rational) => half(add(firstRational, secondRational));
/** −1, 0 or 1 as a < b, a = b, a > b. */
export const compare = ({ numerator, denominator }: Rational, rational: Rational) => {
  const gap = numerator * rational.denominator - rational.numerator * denominator;
  return Number(gap > 0n) - Number(gap < 0n);
};
export const less = (firstRational: Rational, secondRational: Rational) => compare(firstRational, secondRational) < 0;
export const lessOrEqual = (firstRational: Rational, secondRational: Rational) =>
  compare(firstRational, secondRational) <= 0;
export const equal = (firstRational: Rational, secondRational: Rational) =>
  compare(firstRational, secondRational) === 0;
export const rationalMax = (firstRational: Rational, secondRational: Rational) =>
  less(firstRational, secondRational) ? secondRational : firstRational;
export const rationalMin = (firstRational: Rational, secondRational: Rational) =>
  less(firstRational, secondRational) ? firstRational : secondRational;
export const power10 = (exponent: number) => 10n ** BigInt(exponent);

/** ⌊√x⌋ for a whole number x ≥ 0 (Newton's method on whole numbers). */
export function integerSquareRoot(x: bigint): bigint {
  if (x < 2n) return x;
  const step = (guess: bigint): bigint => {
    const next = (guess + x / guess) / 2n;
    return next >= guess ? guess : step(next);
  };
  return step(x);
}

/** Digits of a whole number. */
export const digits = (x: bigint) => babs(x).toString().length;

/** |a| written with `places` decimals, cut off (not rounded), with the given decimal mark. */
export function decimalCut(rational: Rational, places: number, mark: string) {
  const scaled = (babs(rational.numerator) * power10(places)) / rational.denominator;
  const paddedDigits = padStart(scaled.toString(), places + 1, "0");
  const whole = paddedDigits.slice(0, paddedDigits.length - places);
  const fraction = paddedDigits.slice(paddedDigits.length - places);
  return places > 0 ? `${whole}${mark}${fraction}` : whole;
}

/** Whether d has only the prime factors 2 and 5 (so the fraction has a finite decimal expansion), and how many places. */
function finitePlaces(denominator: bigint): number | null {
  const strip = (x: bigint, prime: bigint, exponent: number): [bigint, number] =>
    x % prime === 0n ? strip(x / prime, prime, exponent + 1) : [x, exponent];
  const [withoutTwos, twoExponent] = strip(denominator, 2n, 0);
  const [withoutFives, fiveExponent] = strip(withoutTwos, 5n, 0);
  return withoutFives === 1n ? Math.max(twoExponent, fiveExponent) : null;
}

/** A true minus sign before a written magnitude. */
const signed = ({ numerator }: Rational, body: string) => (numerator < 0n ? `−${body}` : body);

/**
 * How a rational is shown: a whole number; else a finite decimal (up to `maxPlaces` places); else a fraction
 * p/q if it is short; else an approximation “≈ 1,41421356…” (cut off, never rounded up).
 */
export function showRational(rational: Rational, mark = ",", maxPlaces = 14) {
  if (rational.denominator === 1n) return signed(rational, babs(rational.numerator).toString());
  const places = finitePlaces(rational.denominator);
  if (places !== null && places <= maxPlaces) return signed(rational, decimalCut(rational, places, mark));
  if (digits(rational.numerator) + digits(rational.denominator) <= 11)
    return signed(rational, `${babs(rational.numerator)}/${rational.denominator}`);
  // Keep six significant digits however small the number is: 0,00000123456…
  const zeros = Math.max(0, digits(rational.denominator) - digits(rational.numerator) - 1);
  return `≈ ${signed(rational, trimEnd(decimalCut(rational, Math.min(60, Math.max(8, zeros + 6)), mark), "0"))}…`;
}

/** A fraction always as p/q (or a whole number). */
export const fractionText = (rational: Rational) =>
  rational.denominator === 1n
    ? signed(rational, babs(rational.numerator).toString())
    : signed(rational, `${babs(rational.numerator)}/${rational.denominator}`);

/** A float close to a (for drawing only; never for deciding anything). */
export function toNumber(rational: Rational) {
  const scaled = (rational.numerator * power10(17)) / rational.denominator;
  return Number(scaled) / 1e17;
}
