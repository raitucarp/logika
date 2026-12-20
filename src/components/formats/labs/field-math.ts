import { sortBy } from "lodash-es";

/** An exact fraction n/d, always reduced, with d > 0 (an integer has d = 1). */
export interface Fraction {
  readonly numerator: number;
  readonly denominator: number;
}

/** Greatest common divisor of |x| and |y| (gcd(0, 0) = 0). */
export const greatestCommonDivisor = (x: number, y: number): number =>
  y === 0 ? Math.abs(x) : greatestCommonDivisor(y, x % y);

/** n/d reduced, its denominator made positive (d ≠ 0); −0 is written 0. */
export function fraction(numerator: number, denominator = 1): Fraction {
  const divisor = greatestCommonDivisor(numerator, denominator) || 1;
  const signFactor = denominator < 0 ? -1 : 1;
  return { numerator: (signFactor * numerator) / divisor + 0, denominator: (signFactor * denominator) / divisor };
}

export const integer = (wholeNumber: number): Fraction => fraction(wholeNumber, 1);
export const addFractions = ({ numerator, denominator }: Fraction, y: Fraction) =>
  fraction(numerator * y.denominator + y.numerator * denominator, denominator * y.denominator);
export const multiplyFractions = ({ numerator, denominator }: Fraction, y: Fraction) =>
  fraction(numerator * y.numerator, denominator * y.denominator);
export const negateFraction = ({ numerator, denominator }: Fraction) => fraction(-numerator, denominator);
/** 1/x for x ≠ 0. */
export const invertFraction = ({ denominator, numerator }: Fraction) => fraction(denominator, numerator);
export const isSameFraction = ({ numerator, denominator }: Fraction, y: Fraction) =>
  numerator === y.numerator && denominator === y.denominator;
/** x ≤ y, compared exactly by cross-multiplying (both denominators are positive). */
export const isLessOrEqual = ({ numerator, denominator }: Fraction, y: Fraction) =>
  numerator * y.denominator <= y.numerator * denominator;
/** Residue of x modulo m, in 0 … m − 1. */
export const residueOf = (x: number, modulus: number) => ((x % modulus) + modulus) % modulus;

/** A number with a true minus sign. */
export const writeInteger = (wholeNumber: number) => (wholeNumber < 0 ? `−${-wholeNumber}` : String(wholeNumber));

/** A fraction as text: an integer as itself, otherwise n/d, e.g. −3/2. */
export const writeFraction = ({ denominator, numerator }: Fraction) =>
  denominator === 1 ? writeInteger(numerator) : `${writeInteger(numerator)}/${denominator}`;

/** The same as a factor or summand inside a longer expression: negatives and fractions in brackets. */
export const writeTerm = (x: Fraction) =>
  x.numerator < 0 || x.denominator !== 1 ? `(${writeFraction(x)})` : writeFraction(x);

type OfFunction<Value> = (value: Value) => Fraction;

/** Order in which a window is searched for a witness: 0 first, then by size, the positive one before its twin. */
export const bySearch = <Value>(list: Value[], of: OfFunction<Value>) => {
  const measureMagnitude = (value: Value) => Math.abs(of(value).numerator / of(value).denominator);
  const rankNegativeLast = (value: Value) => (of(value).numerator < 0 ? 1 : 0);
  return sortBy(list, [measureMagnitude, rankNegativeLast]);
};
