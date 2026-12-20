import { filter, map, maxBy, range, uniqBy } from "lodash-es";
import { add, divide, fraction, integer, less, negative, sign, sub, type Fraction } from "./cut-fraction";
import {
  addReal,
  approximateReal,
  compareFractionToReal,
  compareReal,
  isRational,
  multiplyReal,
  negativeReal,
  rational,
  type Real,
} from "./cut-real";
import { between, findFraction } from "./cut-set";

/** q is in the cut of x (submerged under the level x). */
export const under = (fraction: Fraction, x: Real) => compareFractionToReal(fraction, x) < 0;

/** The union of the cuts of finitely many levels is the cut of the highest one. */
export const highest = (xValues: Real[]): Real | null => maxBy(xValues, approximateReal) ?? null;

/**
 * Members of the cut of r to take apart, nicest first: just below r in tenths, then further down. Each is checked
 * exactly to lie under r.
 */
export function samples(real: Real, count = 4): Fraction[] {
  const top = Math.ceil(approximateReal(real) * 10);
  const createTry = (tenthsBelow: number) => fraction(top - tenthsBelow, 10);
  const tries = map([5, 1, 3, 10, 15, 20], createTry);
  const isUnderReal = (attempt: Fraction) => under(attempt, real);
  const writeFractionKey = ({ numerator, denominator }: Fraction) => `${numerator}/${denominator}`;
  return uniqBy(filter(tries, isUnderReal), writeFractionKey).slice(0, count);
}

/** α + β: the member t taken apart as p + q with p under a and q under b. */
export function splitSum(
  fraction: Fraction,
  firstReal: Real,
  secondReal: Real
): { firstPart: Fraction; secondPart: Fraction } | null {
  const low = approximateReal(rational(fraction)) - approximateReal(secondReal);
  const splitsSum = (otherFraction: Fraction) =>
    under(otherFraction, firstReal) && under(sub(fraction, otherFraction), secondReal);
  const firstPart = findFraction(low, approximateReal(firstReal), splitsSum);
  return firstPart ? { firstPart, secondPart: sub(fraction, firstPart) } : null;
}

/** −α = {p − q : p < 0, q ∉ α}: the member t taken apart as p − q with p < 0 and q a dry mark of a. */
export function splitNegative(fraction: Fraction, real: Real): { firstPart: Fraction; secondPart: Fraction } | null {
  const splitsNegative = (otherFraction: Fraction) =>
    !under(otherFraction, real) && sign(add(fraction, otherFraction)) < 0;
  const secondPart = findFraction(approximateReal(real) - 1e-9, -approximateReal(rational(fraction)), splitsNegative);
  return secondPart ? { firstPart: add(fraction, secondPart), secondPart } : null;
}

/**
 * α × β for levels a, b ≥ 0: a member t ≥ 0 taken apart as p × q with 0 ≤ p under a and 0 ≤ q under b; a negative
 * member comes from 0_ℝ (returns null parts).
 */
export function splitTimes(
  fraction: Fraction,
  firstReal: Real,
  secondReal: Real
): { firstPart: Fraction; secondPart: Fraction } | null {
  if (sign(fraction) < 0) return null;
  if (sign(fraction) === 0)
    return under(integer(0), firstReal) && under(integer(0), secondReal)
      ? { firstPart: integer(0), secondPart: integer(0) }
      : null;
  const low = approximateReal(rational(fraction)) / Math.max(1e-9, approximateReal(secondReal));
  const splitsProduct = (otherFraction: Fraction) =>
    sign(otherFraction) > 0 && under(otherFraction, firstReal) && under(divide(fraction, otherFraction), secondReal);
  const firstPart = findFraction(low, approximateReal(firstReal), splitsProduct);
  return firstPart ? { firstPart, secondPart: divide(fraction, firstPart) } : null;
}

export const sumLevel = addReal;
export const negativeLevel = negativeReal;
/** The product of two non-negative levels; 0 when either is 0 (then the product is 0_ℝ). */
export const timesLevel = (firstReal: Real, secondReal: Real) => multiplyReal(firstReal, secondReal);
export const nonNegative = (x: Real) => compareReal(x, rational(integer(0))) >= 0;

/** The edge −a stays out of −α when a is a fraction: it would need p = 0. */
export const negativeEdge = (real: Real): Fraction | null => (isRational(real) ? negative(real.rationalPart) : null);

/** The first flood of an endless run that already covers q (q < a_k), or null if none of the listed ones do. */
export const coveringStep = (fraction: Fraction, steps: Fraction[]) => {
  const coversFraction = (index: number) => less(fraction, steps[index]);
  const stepIndex = range(steps.length).find(coversFraction);
  return stepIndex === undefined ? null : { k: stepIndex, step: steps[stepIndex] };
};

/**
 * Whether β is an upper bound of the floods: if not, a flood α above it and a mark r in α but not in β; if it is
 * but lies above λ, a mark r in β but not in λ (so λ is smaller). `lambda` is the union's level.
 */
export function judgeBeta(beta: Real, floods: Real[], lambda: Real) {
  const isCompareRealAboveZero = (x: Real) => compareReal(x, beta) > 0;
  const over = floods.find(isCompareRealAboveZero);
  if (over) {
    const witnessMark = isRational(beta) ? beta.rationalPart : between(beta, over);
    return { kind: "notBound" as const, alpha: over, witness: witnessMark };
  }
  if (compareReal(beta, lambda) === 0) return { kind: "equal" as const, alpha: null, witness: null };
  return {
    kind: "above" as const,
    alpha: null,
    witness: isRational(lambda) ? lambda.rationalPart : between(lambda, beta),
  };
}
