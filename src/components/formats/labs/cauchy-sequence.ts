import { constant, map, memoize, range, reduce } from "lodash-es";
import { match } from "ts-pattern";
import type { CauchySequenceData } from "@/data/schema/cauchy-lab";
import { ONE, ZERO, add, multiply, power10, rational, rationalOf, sub, type Rational } from "./cauchy-rational";
import { computeDecimals, NEWTON_CAP } from "./cauchy-sequence-helpers";

/** Where a sequence hones in: a rational, √2, or nowhere (it is not Cauchy). */
export type CauchyLimit = { at: "rat"; rational: Rational } | { at: "sqrt2" } | { at: "none" };

/** ⌊10ⁿ√2⌋/10ⁿ: √2 cut off after n decimals (1, 1.4, 1.41, 1.414, …). */
export const decimalsOf = memoize(computeDecimals);

const computeNewtonTerm = (termIndex: number): Rational => {
  if (termIndex === 0) return rational(2);
  const x = newtonOf(termIndex - 1);
  return rational(x.numerator * x.numerator + 2n * x.denominator * x.denominator, 2n * x.numerator * x.denominator);
};

/** Newton's tuning of √2 from above: x₀ = 2, x_{n+1} = x_n/2 + 1/x_n = 2, 3/2, 17/12, 577/408, … */
export const newtonOf = memoize(computeNewtonTerm);

const computeHarmonicSum = (termIndex: number): Rational =>
  termIndex === 0 ? ONE : add(harmonicOf(termIndex - 1), rational(1, termIndex + 1));

/** 1 + 1/2 + … + 1/(n + 1). */
export const harmonicOf = memoize(computeHarmonicSum);

/** The n-th term f(n) of a sequence. */
export function term(sequence: CauchySequenceData, termIndex: number): Rational {
  const value = sequence.value ? rationalOf(sequence.value) : ZERO;
  const whenDecimals = () => decimalsOf(termIndex);
  const whenDecimalsAbove = () => add(decimalsOf(termIndex), rational(1, power10(termIndex)));
  const whenDecimalsShifted = () => (termIndex === 0 ? value : decimalsOf(termIndex));
  const whenNewtonTerm = () => newtonOf(termIndex);
  const whenInverseSquareTerm = () => rational(1, (termIndex + 1) * (termIndex + 1));
  const whenSignedHarmonicTerm = () => rational(termIndex % 2 === 0 ? 1 : -1, termIndex + 1);
  const whenAlternating = () => rational(termIndex % 2);
  const whenHarmonic = () => {
    const warmHarmonicCache = (_: Rational, earlierIndex: number) => harmonicOf(earlierIndex);
    // Fill the memo from below so a long jump never recurses deeply.
    reduce(range(0, termIndex, 256), warmHarmonicCache, ZERO);
    return harmonicOf(termIndex);
  };
  return match(sequence.kind)
    .with("constant", constant(value))
    .with("decimals", whenDecimals)
    .with("decimalsAbove", whenDecimalsAbove)
    .with("decimalsShifted", whenDecimalsShifted)
    .with("newton", whenNewtonTerm)
    .with("inverseSquare", whenInverseSquareTerm)
    .with("signedHarmonic", whenSignedHarmonicTerm)
    .with("alternating", whenAlternating)
    .with("harmonic", whenHarmonic)
    .exhaustive();
}

export const terms = (sequence: CauchySequenceData, last: number) => {
  const createTerm = (index: number) => term(sequence, index);
  return map(range(0, last + 1), createTerm);
};

const whenTendingToRoot = (): CauchyLimit => ({ at: "sqrt2" });
const whenInverseSquareOrSignedHarmonic = (): CauchyLimit => ({ at: "rat", rational: ZERO });
const whenAlternatingOrHarmonic = (): CauchyLimit => ({ at: "none" });

export function limitOf(sequence: CauchySequenceData): CauchyLimit {
  const whenConstant = (): CauchyLimit => ({ at: "rat", rational: sequence.value ? rationalOf(sequence.value) : ZERO });
  return match(sequence.kind)
    .returnType<CauchyLimit>()
    .with("constant", whenConstant)
    .with("decimals", "decimalsAbove", "decimalsShifted", "newton", whenTendingToRoot)
    .with("inverseSquare", "signedHarmonic", whenInverseSquareOrSignedHarmonic)
    .with("alternating", "harmonic", whenAlternatingOrHarmonic)
    .exhaustive();
}

export const sameLimit = (firstLimit: CauchyLimit, secondLimit: CauchyLimit) =>
  (firstLimit.at === "sqrt2" && secondLimit.at === "sqrt2") ||
  (firstLimit.at === "rat" &&
    secondLimit.at === "rat" &&
    firstLimit.rational.numerator === secondLimit.rational.numerator &&
    firstLimit.rational.denominator === secondLimit.rational.denominator);

/**
 * An upper bound t(ℓ) on |f(n) − L| for every n > ℓ (L the limit), proved once for each kind:
 * decimals: √2 − 10^{−n} < f(n) < √2, so t = 1/10^{ℓ+1} (from above: √2 < f(n) < √2 + 10^{−n}, the same t) · Newton: x_n > √2 and x_n − √2 = (x_n² − 2)/(x_n + √2),
 * where x_n + √2 > 14/5, and the terms come down, so t = 5(x_{ℓ+1}² − 2)/14 · 1/(n+1)²: t = 1/(ℓ+2)² ·
 * (−1)ⁿ/(n+1): t = 1/(ℓ+2) · constants: t = 0. Null for sequences without a limit.
 */
export function tail(sequence: CauchySequenceData, limit: number): Rational | null {
  const whenDecimalTail = () => rational(1, power10(limit + 1));
  const whenNewtonTail = () => {
    // Past x₁₃ the bound at 13 still holds (x_n − √2 only shrinks), and the terms grow to thousands of digits.
    const x = newtonOf(Math.min(limit, NEWTON_CAP) + 1);
    return multiply(rational(5, 14), sub(multiply(x, x), rational(2)));
  };
  const whenInverseSquareTail = () => rational(1, (limit + 2) * (limit + 2));
  const whenSignedHarmonicTail = () => rational(1, limit + 2);
  return match(sequence.kind)
    .with("constant", constant(ZERO))
    .with("decimals", "decimalsAbove", "decimalsShifted", whenDecimalTail)
    .with("newton", whenNewtonTail)
    .with("inverseSquare", whenInverseSquareTail)
    .with("signedHarmonic", whenSignedHarmonicTail)
    .with("alternating", "harmonic", constant(null))
    .exhaustive();
}

/**
 * Whether all terms lie on one side of the limit and never reach it (then two terms beyond ℓ are less than t(ℓ)
 * apart; otherwise less than 2·t(ℓ)). Constants count as one-sided: their terms never differ.
 */
export const oneSided = ({ kind }: CauchySequenceData) => kind !== "signedHarmonic";

/**
 * The Cauchy promise beyond ℓ: an exact bound B with |f(m) − f(n)| < B for all m, n > ℓ (or = 0 for a constant),
 * so the band of width ε holds forever once B ≤ ε. The sequence 0, 1, 0, 1, … has B = 1 only for ε > 1 (two
 * terms differ by at most 1). Null when nothing can be promised.
 */
export function cauchyBound(sequence: CauchySequenceData, limit: number): Rational | null {
  const tailBound = tail(sequence, limit);
  if (tailBound !== null) return oneSided(sequence) ? tailBound : multiply(rational(2), tailBound);
  return sequence.kind === "alternating" ? ONE : null;
}

/** Whether the promise B ≤ ε (or, for 0, 1, 0, 1, …, 1 < ε) holds beyond ℓ. */
export function promised(sequence: CauchySequenceData, limit: number, epsilon: Rational): Rational | null {
  const bound = cauchyBound(sequence, limit);
  if (bound === null) return null;
  const x = sub(epsilon, bound);
  const isOk = sequence.kind === "alternating" ? x.numerator > 0n : x.numerator >= 0n;
  return isOk ? bound : null;
}
