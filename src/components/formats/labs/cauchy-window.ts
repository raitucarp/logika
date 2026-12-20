import { map, range, reduce } from "lodash-es";
import type { CauchySequenceData } from "@/data/schema/cauchy-lab";
import { absolute, compare, lessOrEqual, rational, sub, type Rational } from "./cauchy-rational";
import { harmonicOf, promised, term } from "./cauchy-sequence";

/** inside: the band holds forever · broken: two terms in view break it · beyond: two terms past the view break it · undecided. */
export type CauchyStatus = "inside" | "broken" | "beyond" | "undecided";

export interface CauchyWindowResult {
  readonly status: CauchyStatus;
  /** The two indices that break the band (m < n), when broken. */
  readonly firstIndex: number;
  readonly secondIndex: number;
  readonly difference: Rational;
  /** max − min of the terms beyond ℓ in view. */
  readonly spread: Rational;
  /** The promise B with |f(m) − f(n)| < B beyond ℓ, when it is at most ε. */
  readonly bound: Rational | null;
  /** The least ℓ whose promise is at most ε (null: no ℓ ever works). */
  readonly need: number | null;
}

/** Index of the largest and of the smallest value from `from` on (the first one on ties). */
function extremes(values: Rational[], from: number) {
  const index = range(from, values.length);
  const keepLargest = (best: number, index: number) => (compare(values[index], values[best]) > 0 ? index : best);
  const top = reduce(index, keepLargest, from);
  const keepSmallest = (best: number, index: number) => (compare(values[index], values[best]) < 0 ? index : best);
  const bottom = reduce(index, keepSmallest, from);
  return { top, bottom };
}

type IsEnoughFunction = (limit: number) => boolean;

/** The first ℓ ≥ 0 for which `isEnough(ℓ)` holds, assuming it keeps holding once it does (search up to `cap`). */
export function firstLimit(isEnough: IsEnoughFunction, cap = 1 << 22): number | null {
  if (isEnough(0)) return 0;
  const climb = (high: number): number | null => {
    if (high > cap) return null;
    return isEnough(high) ? high : climb(high * 2);
  };
  const high = climb(1);
  if (high === null) return null;
  const narrow = (low: number, top: number): number => {
    if (top - low <= 1) return top;
    const middle = Math.floor((low + top) / 2);
    return isEnough(middle) ? narrow(low, middle) : narrow(middle, top);
  };
  return narrow(high / 2, high);
}

/**
 * The partial sums 1 + 1/2 + … + 1/(n + 1) are not Cauchy: with n = ℓ + 1 and m + 1 = 2ʲ(n + 1), the terms
 * 1/(n + 2), …, 1/(m + 1) come in j blocks, each of k terms that are each at least 1/(2k), so
 * f(m) − f(n) ≥ j/2. Taking j/2 ≥ ε defeats ℓ.
 */
export function harmonicWitness(limit: number, epsilon: Rational) {
  const index = Math.max(1, Number((2n * epsilon.numerator + epsilon.denominator - 1n) / epsilon.denominator));
  const earlierIndex = limit + 1;
  const laterIndex = 2 ** index * (earlierIndex + 1) - 1;
  return { laterIndex, earlierIndex, difference: sub(harmonicOf(laterIndex), harmonicOf(earlierIndex)) };
}

/** Lab 1's judgement of ℓ for the sequence s and the band ε, looking at the terms f(0), …, f(last). */
export function judgeWindow(
  sequence: CauchySequenceData,
  epsilon: Rational,
  limit: number,
  last: number
): CauchyWindowResult {
  const createValue = (index: number) => term(sequence, index);
  const values = map(range(0, last + 1), createValue);
  const { top, bottom } = extremes(values, Math.min(limit + 1, last));
  const spread = sub(values[top], values[bottom]);
  const isPromiseKept = (candidateLimit: number) => promised(sequence, candidateLimit, epsilon) !== null;
  const need = firstLimit(isPromiseKept);
  const base = {
    firstIndex: Math.min(top, bottom),
    secondIndex: Math.max(top, bottom),
    difference: spread,
    spread,
    bound: null,
    need,
  };
  if (lessOrEqual(epsilon, spread)) return { ...base, status: "broken" };
  const bound = promised(sequence, limit, epsilon);
  if (bound !== null) return { ...base, status: "inside", bound };
  if (sequence.kind === "harmonic") {
    const witness = harmonicWitness(limit, epsilon);
    return {
      ...base,
      firstIndex: witness.earlierIndex,
      secondIndex: witness.laterIndex,
      difference: witness.difference,
      status: "beyond",
    };
  }
  return { ...base, status: "undecided" };
}

/** |f(m) − f(n)| for the readout. */
export const gapOf = (sequence: CauchySequenceData, firstIndex: number, secondIndex: number) =>
  absolute(sub(term(sequence, firstIndex), term(sequence, secondIndex)));

interface Fraction {
  readonly numerator: number;
  readonly denominator: number;
}

/** The ε of a JSON fraction. */
export const epsilonOf = (fraction: Fraction) => rational(fraction.numerator, fraction.denominator);
