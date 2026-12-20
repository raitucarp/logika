/**
 * Exact fractions for the gauge post of Lake Limboto. Every mark on a post
 * is a fraction n/d kept in lowest terms with d > 0, so equality is plain
 * equality of numerator and denominator. The numbers stay small here
 * (denominators up to a few thousand), well inside exact double integers.
 */

export interface Rational {
  readonly numerator: number;
  readonly denominator: number;
}

const greatestCommonDivisor = (first: number, second: number): number =>
  second === 0 ? Math.abs(first) : greatestCommonDivisor(second, first % second);

/** The fraction n/d in lowest terms. */
export function makeRational(numerator: number, denominator = 1): Rational {
  const sign = denominator < 0 ? -1 : 1;
  const commonDivisor = greatestCommonDivisor(numerator, denominator) || 1;
  return { numerator: (sign * numerator) / commonDivisor + 0, denominator: (sign * denominator) / commonDivisor };
}

export const ZERO = makeRational(0);

/** Reads "3/2", "-1/2" or "2" (a Unicode minus is accepted too). */
export function parseRational(text: string): Rational {
  const [first, second] = text.trim().replace("−", "-").split("/");
  return makeRational(Number(first), second === undefined ? 1 : Number(second));
}

export const addRational = ({ numerator, denominator }: Rational, otherRational: Rational) =>
  makeRational(
    numerator * otherRational.denominator + otherRational.numerator * denominator,
    denominator * otherRational.denominator
  );
export const subtractRational = ({ numerator, denominator }: Rational, otherRational: Rational) =>
  makeRational(
    numerator * otherRational.denominator - otherRational.numerator * denominator,
    denominator * otherRational.denominator
  );
export const multiplyRational = ({ numerator, denominator }: Rational, otherRational: Rational) =>
  makeRational(numerator * otherRational.numerator, denominator * otherRational.denominator);
export const compareRational = ({ numerator, denominator }: Rational, otherRational: Rational) =>
  Math.sign(numerator * otherRational.denominator - otherRational.numerator * denominator);
export const isEqualRational = ({ numerator, denominator }: Rational, otherRational: Rational) =>
  numerator === otherRational.numerator && denominator === otherRational.denominator;
export const rationalToNumber = ({ numerator, denominator }: Rational) => numerator / denominator;

/** A fraction as written on the post: "3/2", "−1/2", "2". */
export const showRational = ({ numerator, denominator }: Rational) =>
  `${numerator < 0 ? "−" : ""}${Math.abs(numerator)}${denominator === 1 ? "" : `/${denominator}`}`;
