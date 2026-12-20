import { find, includes, map, range, reduce } from "lodash-es";
import type { CauchySequenceData } from "@/data/schema/cauchy-lab";
import {
  ZERO,
  absolute,
  add,
  compare,
  lessOrEqual,
  less,
  multiply,
  power10,
  rational,
  sub,
  type Rational,
} from "./cauchy-rational";
import { decimalsOf, limitOf, sameLimit, tail, term } from "./cauchy-sequence";
import { firstLimit, type CauchyStatus } from "./cauchy-window";

export interface CauchySameResult {
  readonly status: CauchyStatus;
  /** Where |(f − g)(n)| ≥ ε, when broken. */
  readonly termIndex: number;
  readonly difference: Rational;
  /** The promise: |(f − g)(n)| ≤ bound for all n > ℓ, when it is below ε. */
  readonly bound: Rational | null;
  readonly need: number | null;
  /** Whether f ≎ g: the difference tends to 0 (both hone in on the same place). */
  readonly isSame: boolean;
}

/** (f − g)(n) = f(n) − g(n). */
export const differenceAt = (
  firstSequence: CauchySequenceData,
  secondSequence: CauchySequenceData,
  termIndex: number
) => sub(term(firstSequence, termIndex), term(secondSequence, termIndex));

/** Sequences that differ at most at 0 (√2's decimals and the same with another first term). */
const family = ({ kind }: CauchySequenceData) => (kind === "decimalsShifted" ? "decimals" : kind);
const agreeAfterZero = (firstSequence: CauchySequenceData, secondSequence: CauchySequenceData) =>
  family(firstSequence) === family(secondSequence) && firstSequence.kind !== "constant";
/** √2's decimals from below and from above: for n ≥ 1 they differ by exactly 1/10ⁿ. */
const DECIMALS: string[] = ["decimals", "decimalsAbove"];
const belowAbove = (firstSequence: CauchySequenceData, secondSequence: CauchySequenceData) =>
  family(firstSequence) !== family(secondSequence) &&
  includes(DECIMALS, family(firstSequence)) &&
  includes(DECIMALS, family(secondSequence));

/** Kinds whose far terms are cheap to compute (Newton's are not). */
const cheap = ({ kind }: CauchySequenceData) => kind !== "newton";
const FAR = 120;

/**
 * A bound on |(f − g)(n)| for every n > ℓ when f and g hone in on the same place: |f(n) − L| + |L − g(n)| ≤ t_f(ℓ) +
 * t_g(ℓ); 0 when they agree after the first term; 1/10^{ℓ+1} for √2's decimals from below and from above. Null
 * when they hone in on different places (or nowhere).
 */
export function sameBound(
  firstSequence: CauchySequenceData,
  secondSequence: CauchySequenceData,
  limit: number
): Rational | null {
  if (agreeAfterZero(firstSequence, secondSequence)) return ZERO;
  if (belowAbove(firstSequence, secondSequence)) return rational(1, power10(limit + 1));
  if (!sameLimit(limitOf(firstSequence), limitOf(secondSequence))) return null;
  const firstTail = tail(firstSequence, limit);
  const secondTail = tail(secondSequence, limit);
  return firstTail && secondTail ? add(firstTail, secondTail) : null;
}

/** √2's decimals from below against a constant q ≥ √2 (q ≥ 0, q² ≥ 2), in either order. */
function constantAbove(firstSequence: CauchySequenceData, secondSequence: CauchySequenceData) {
  const [constantSequence, movingSequence] =
    firstSequence.kind === "constant" ? [firstSequence, secondSequence] : [secondSequence, firstSequence];
  if (constantSequence.kind !== "constant" || family(movingSequence) !== "decimals") return null;
  const otherRational = term(constantSequence, 0);
  return otherRational.numerator >= 0n && lessOrEqual(rational(2), multiply(otherRational, otherRational))
    ? otherRational
    : null;
}

/**
 * Pairs that hone in on different places may still stay within a wide ε: √2's decimals rise from n = 1 on, so
 * against a constant q ≥ √2 the gap q − f(n) is at most q − f(ℓ + 1) beyond ℓ. Some ℓ works exactly when
 * q − ε < √2, that is q − ε < 0 or (q − ε)² < 2.
 */
function apartBound(
  firstSequence: CauchySequenceData,
  secondSequence: CauchySequenceData,
  limit: number
): Rational | null {
  const constant = constantAbove(firstSequence, secondSequence);
  return constant ? sub(constant, decimalsOf(limit + 1)) : null;
}
const apartReachable = (firstSequence: CauchySequenceData, secondSequence: CauchySequenceData, epsilon: Rational) => {
  const constant = constantAbove(firstSequence, secondSequence);
  const loweredConstant = constant ? sub(constant, epsilon) : null;
  return (
    loweredConstant !== null &&
    (loweredConstant.numerator < 0n || less(multiply(loweredConstant, loweredConstant), rational(2)))
  );
};

/** The bound is a promise for ε once it is below ε. */
const keeps = (bound: Rational | null, epsilon: Rational) => bound !== null && less(bound, epsilon);

/** Lab 2's judgement of ℓ for the pair (f, g) and the band ε, looking at n = 0, …, last. */
export function judgeSame(
  firstSequence: CauchySequenceData,
  secondSequence: CauchySequenceData,
  epsilon: Rational,
  limit: number,
  last: number
): CauchySameResult {
  const isSame =
    agreeAfterZero(firstSequence, secondSequence) || sameLimit(limitOf(firstSequence), limitOf(secondSequence));
  const boundAt = (candidateLimit: number) =>
    isSame
      ? sameBound(firstSequence, secondSequence, candidateLimit)
      : apartBound(firstSequence, secondSequence, candidateLimit);
  const keepsWithinBand = (candidateLimit: number) => keeps(boundAt(candidateLimit), epsilon);
  const need = isSame || apartReachable(firstSequence, secondSequence, epsilon) ? firstLimit(keepsWithinBand) : null;
  const index = range(Math.min(limit + 1, last), last + 1);
  const createDifference = (termIndex: number) => absolute(differenceAt(firstSequence, secondSequence, termIndex));
  const differences = map(index, createDifference);
  const keepLargestDifference = (best: number, index: number) =>
    compare(differences[index], differences[best]) > 0 ? index : best;
  const worst = reduce(range(differences.length), keepLargestDifference, 0);
  const base = { termIndex: index[worst], difference: differences[worst], bound: null, need, isSame };
  if (lessOrEqual(epsilon, differences[worst])) return { ...base, status: "broken" };
  const bound = boundAt(limit);
  if (keeps(bound, epsilon)) return { ...base, status: "inside", bound };
  if (!isSame && cheap(firstSequence) && cheap(secondSequence)) {
    const isApartAtIndex = (index: number) =>
      lessOrEqual(epsilon, absolute(differenceAt(firstSequence, secondSequence, index)));
    const far = find(range(last + 1, last + FAR), isApartAtIndex);
    if (far !== undefined)
      return {
        ...base,
        termIndex: far,
        difference: absolute(differenceAt(firstSequence, secondSequence, far)),
        status: "beyond",
      };
  }
  return { ...base, status: "undecided" };
}
