import { constant, find, range } from "lodash-es";
import { match } from "ts-pattern";

/**
 * Exact fractions on the bamboo ruler, kept as BigInt pairs so squares of
 * large numerators and denominators never round. A "gap point" is either √2
 * (no fraction sits there) or a fraction c; the ruler's set is always "every
 * mark below the gap point": {p ∈ ℚ : p² < 2 or p < 0}, or {p ∈ ℚ : p < c}.
 */

export interface Fraction {
  readonly numerator: bigint;
  /** Always positive. */
  readonly denominator: bigint;
}

export type GapPoint = { readonly kind: "root2" } | { readonly kind: "frac"; readonly at: Fraction };

/** "7/5", "-3/2" or "2" (claims keep their unreduced form, e.g. "12/8"). */
export function parseFraction(id: string): Fraction {
  const [first, second] = id.split("/");
  return { numerator: BigInt(first.trim()), denominator: BigInt((second ?? "1").trim()) };
}

export const idOf = ({ denominator, numerator }: Fraction) =>
  denominator === 1n ? `${numerator}` : `${numerator}/${denominator}`;

/** The id as written on the ruler (with a true minus sign). */
export const shownFraction = (id: string) => id.replace("-", "−");

export const compare = ({ numerator, denominator }: Fraction, otherFraction: Fraction) => {
  const crossDifference = numerator * otherFraction.denominator - otherFraction.numerator * denominator;
  const isLarger = () => crossDifference > 0n;
  const isSmaller = () => crossDifference < 0n;
  return match(crossDifference).when(isLarger, constant(1)).when(isSmaller, constant(-1)).otherwise(constant(0));
};

export const valueOf = ({ numerator, denominator }: Fraction) => Number(numerator) / Number(denominator);

/** ⌊a / b⌋ for b > 0 (BigInt division truncates toward zero). */
const floorDivide = (first: bigint, second: bigint) =>
  first >= 0n ? first / second : -((-first + second - 1n) / second);

/** Integer square root ⌊√n⌋ by Newton's method from above. */
export function integerSquareRoot(radicand: bigint): bigint {
  const step = (x: bigint): bigint => {
    const y = (x + radicand / x) / 2n;
    return y >= x ? x : step(y);
  };
  return radicand < 2n ? radicand : step(radicand);
}

/** Is the fraction below the gap point? (For √2: p² < 2q² or p < 0.) */
export const isBelow = (gapPoint: GapPoint, fraction: Fraction) =>
  gapPoint.kind === "root2"
    ? fraction.numerator < 0n ||
      fraction.numerator * fraction.numerator < 2n * fraction.denominator * fraction.denominator
    : compare(fraction, gapPoint.at) < 0;

/** The smallest numerator p with p/q above the point (strictly). */
const firstAbove = (gapPoint: GapPoint, denominator: bigint) =>
  gapPoint.kind === "root2"
    ? integerSquareRoot(2n * denominator * denominator) + 1n
    : floorDivide(gapPoint.at.numerator * denominator, gapPoint.at.denominator) + 1n;

/** Largest denominator searched for the simplest fraction between two points. */
const SEARCH = 20000;

/**
 * The simplest fraction (smallest denominator) strictly between two points
 * `lo` < `hi`. Between two different points of the line there is always one
 * (the rationals are dense), so the search only stops early if the points
 * are absurdly close.
 */
export function simplestBetween(gapPoint: GapPoint, otherGapPoint: GapPoint): Fraction | null {
  const isBelowOtherGapPoint = (index: number) =>
    isBelow(otherGapPoint, { numerator: firstAbove(gapPoint, BigInt(index)), denominator: BigInt(index) });
  const denominator = find(range(1, SEARCH), isBelowOtherGapPoint);
  return denominator === undefined
    ? null
    : { numerator: firstAbove(gapPoint, BigInt(denominator)), denominator: BigInt(denominator) };
}

export const point = (fraction: Fraction): GapPoint => ({ kind: "frac", at: fraction });

/** p² and 2q², the tile counts of the measuring test (as text, exact). */
export const squares = ({ numerator, denominator }: Fraction) => ({
  sq: numerator * numerator,
  twice: 2n * denominator * denominator,
});
