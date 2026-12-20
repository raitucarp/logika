/** Exact fractions for the cuts labs: p/q with q > 0 and no common factor (0 is 0/1). */
export interface Fraction {
  readonly numerator: number;
  readonly denominator: number;
}

const greatestCommonDivisor = (x: number, y: number): number =>
  y === 0 ? Math.abs(x) : greatestCommonDivisor(y, x % y);

/** The fraction p/q in lowest terms with a positive denominator (q ≠ 0). */
export function fraction(numerator: number, denominator = 1): Fraction {
  const divisor = greatestCommonDivisor(numerator, denominator) || 1;
  const signFactor = denominator < 0 ? -1 : 1;
  return { numerator: (signFactor * numerator) / divisor + 0, denominator: (signFactor * denominator) / divisor };
}

export const ZERO = fraction(0);
export const integer = (wholeNumber: number) => fraction(wholeNumber);

export const add = ({ numerator, denominator }: Fraction, y: Fraction) =>
  fraction(numerator * y.denominator + y.numerator * denominator, denominator * y.denominator);
export const negative = ({ numerator, denominator }: Fraction) => fraction(-numerator, denominator);
export const sub = (x: Fraction, y: Fraction) => add(x, negative(y));
export const multiply = ({ numerator, denominator }: Fraction, y: Fraction) =>
  fraction(numerator * y.numerator, denominator * y.denominator);
/** x / y (y ≠ 0). */
export const divide = ({ numerator, denominator }: Fraction, y: Fraction) =>
  fraction(numerator * y.denominator, denominator * y.numerator);

/** −1, 0 or 1 as x is below, at or above y. */
export const otherCompare = ({ numerator, denominator }: Fraction, y: Fraction) =>
  Math.sign(numerator * y.denominator - y.numerator * denominator);
export const sign = ({ numerator }: Fraction) => Math.sign(numerator);
export const less = (x: Fraction, y: Fraction) => otherCompare(x, y) < 0;
export const same = (x: Fraction, y: Fraction) => otherCompare(x, y) === 0;
export const approximate = ({ numerator, denominator }: Fraction) => numerator / denominator;

/** A whole number with a true minus sign. */
export const signed = (wholeNumber: number) => (wholeNumber < 0 ? `−${-wholeNumber}` : String(wholeNumber));

/** Plain text of a fraction: 3/2, −1/2, 2, 0. */
export const fractionText = ({ denominator, numerator }: Fraction) =>
  denominator === 1 ? signed(numerator) : `${signed(numerator)}/${denominator}`;

/** k/d written with the denominator d kept (1414/1000), or as a whole number when d divides k. */
export const markText = (numerator: number, denominator: number) =>
  numerator % denominator === 0 ? signed(numerator / denominator) : `${signed(numerator)}/${denominator}`;

/** Reads "p/q", "p", "−p/q" or "-p/q" typed by a learner (null when it is not a fraction). */
export function parseFraction(raw: string): Fraction | null {
  const parts = raw
    .replace(/\s+/g, "")
    .replace(/−/g, "-")
    .match(/^(-?\d{1,7})(?:\/(\d{1,7}))?$/);
  if (!parts) return null;
  const denominator = parts[2] === undefined ? 1 : Number(parts[2]);
  return denominator === 0 ? null : fraction(Number(parts[1]), denominator);
}
