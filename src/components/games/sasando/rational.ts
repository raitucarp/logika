import { constant, padStart, trimEnd } from "lodash-es";
import { match } from "ts-pattern";

/**
 * Exact rational numbers on BigInt, the only numbers the tuning workshop
 * trusts: every pitch, gap and tolerance is a fraction n/d in lowest terms
 * with d > 0. Floats are used only to place things on screen.
 */

export interface Rational {
  readonly numerator: bigint;
  readonly denominator: bigint;
}

const babs = (x: bigint) => (x < BigInt(0) ? -x : x);
const greatestCommonDivisor = (first: bigint, second: bigint): bigint =>
  second === BigInt(0) ? babs(first) : greatestCommonDivisor(second, first % second);

export function rationalOf(numerator: bigint | number, denominator: bigint | number = 1): Rational {
  const bigNumerator = BigInt(numerator);
  const bigDenominator = BigInt(denominator);
  const divisor = greatestCommonDivisor(bigNumerator, bigDenominator) || BigInt(1);
  const sign = bigDenominator < BigInt(0) ? BigInt(-1) : BigInt(1);
  return { numerator: (sign * bigNumerator) / divisor, denominator: (sign * bigDenominator) / divisor };
}

/** Reads "3/2", "-1/4", "2" or "1.414". */
export function parse(text: string): Rational {
  const trimmed = text.trim();
  if (trimmed.includes("/")) {
    const [first, second] = trimmed.split("/");
    return rationalOf(BigInt(first), BigInt(second));
  }
  if (!trimmed.includes(".")) return rationalOf(BigInt(trimmed));
  const [whole, fraction] = trimmed.split(".");
  const isNegative = whole.startsWith("-");
  const scale = BigInt(10) ** BigInt(fraction.length);
  const body = babs(BigInt(whole)) * scale + BigInt(fraction);
  return rationalOf(isNegative ? -body : body, scale);
}

export const ZERO = rationalOf(0);
export const add = ({ numerator, denominator }: Rational, otherRational: Rational) =>
  rationalOf(
    numerator * otherRational.denominator + otherRational.numerator * denominator,
    denominator * otherRational.denominator
  );
export const sub = ({ numerator, denominator }: Rational, otherRational: Rational) =>
  rationalOf(
    numerator * otherRational.denominator - otherRational.numerator * denominator,
    denominator * otherRational.denominator
  );
export const multiply = ({ numerator, denominator }: Rational, otherRational: Rational) =>
  rationalOf(numerator * otherRational.numerator, denominator * otherRational.denominator);
export const divide = ({ numerator, denominator }: Rational, otherRational: Rational) =>
  rationalOf(numerator * otherRational.denominator, denominator * otherRational.numerator);
export const negative = ({ numerator, denominator }: Rational) => rationalOf(-numerator, denominator);
export const absolute = ({ numerator, denominator }: Rational) => rationalOf(babs(numerator), denominator);
export const compare = ({ numerator, denominator }: Rational, otherRational: Rational) => {
  const x = numerator * otherRational.denominator - otherRational.numerator * denominator;
  const isPositiveDifference = () => x > BigInt(0);
  const isNegativeDifference = () => x < BigInt(0);
  return match(x)
    .when(isPositiveDifference, constant(1))
    .when(isNegativeDifference, constant(-1))
    .otherwise(constant(0));
};
export const less = (rational: Rational, otherRational: Rational) => compare(rational, otherRational) < 0;
export const lessOrEqual = (rational: Rational, otherRational: Rational) => compare(rational, otherRational) <= 0;
export const equal = (rational: Rational, otherRational: Rational) => compare(rational, otherRational) === 0;
export const half = (rational: Rational, otherRational: Rational) =>
  divide(add(rational, otherRational), rationalOf(2));
export const power = (rational: Rational, exponent: number): Rational =>
  exponent <= 0 ? rationalOf(1) : multiply(rational, power(rational, exponent - 1));
export const sign = (rational: Rational) => compare(rational, ZERO);

/** A float for drawing only. */
export const toNumber = ({ numerator, denominator }: Rational) => Number(numerator) / Number(denominator);

/** Integer square root (floor) of a non-negative BigInt, by Newton's method. */
export function integerSquareRoot(radicand: bigint): bigint {
  if (radicand < BigInt(2)) return radicand;
  const step = (x: bigint): bigint => {
    const y = (x + radicand / x) / BigInt(2);
    return y >= x ? x : step(y);
  };
  return step(radicand);
}

/** Does the decimal expansion of `a` end (denominator built of 2s and 5s only)? */
function decimalPlaces(rational: Rational): number | null {
  const strip = (denominator: bigint, prime: bigint, exponent: number): [bigint, number] =>
    denominator % prime === BigInt(0) ? strip(denominator / prime, prime, exponent + 1) : [denominator, exponent];
  const [oddPart, twos] = strip(rational.denominator, BigInt(2), 0);
  const [rest, fives] = strip(oddPart, BigInt(5), 0);
  return rest === BigInt(1) ? Math.max(twos, fives) : null;
}

export interface FormatOptions {
  readonly style: "frac" | "dec";
  /** Decimal mark ("," in Indonesian). */
  readonly mark: string;
  /** Longest exact decimal; longer or endless ones are rounded to 4 places and marked “≈”. */
  readonly maxPlaces?: number;
}

const MINUS = "−";

/** Writes a decimal with `places` digits (rounded half up), trailing zeros dropped. */
function decimal(numerator: bigint, denominator: bigint, places: number, mark: string) {
  const scale = BigInt(10) ** BigInt(places);
  const digits = (numerator * scale * BigInt(2) + denominator) / (BigInt(2) * denominator);
  const fraction = trimEnd(padStart(String(digits % scale), places, "0"), "0");
  return `${digits / scale}${fraction ? mark + fraction : ""}`;
}

/** Writes a rational for in-world labels: "3/2", "−1/4", "1,414", "≈1,3889", "2". */
export function format(rational: Rational, formatOptions: FormatOptions): string {
  const { style, maxPlaces, mark } = formatOptions;
  const { denominator } = rational;
  const sign = rational.numerator < BigInt(0) ? MINUS : "";
  const numerator = babs(rational.numerator);
  if (denominator === BigInt(1)) return `${sign}${numerator}`;
  if (style === "frac") return `${sign}${numerator}/${denominator}`;
  const places = decimalPlaces(rational);
  if (places !== null && places <= (maxPlaces ?? 7)) return sign + decimal(numerator, denominator, places, mark);
  return `≈${sign}${decimal(numerator, denominator, 4, mark)}`;
}
