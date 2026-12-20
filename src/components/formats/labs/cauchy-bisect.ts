import { range, reduce } from "lodash-es";
import { match } from "ts-pattern";
import type { CauchySasandoSet } from "@/data/schema/cauchy-lab";
import { ZERO, lessOrEqual, less, mid, multiply, rationalOf, sub, toNumber, type Rational } from "./cauchy-rational";

/** One row of the tuning: f(n) from above, g(n) from below, the midpoint a_n, and which tests a_n passed. */
export interface CauchyBisectRow {
  readonly step: number;
  readonly upper: Rational;
  readonly lower: Rational;
  readonly midpoint: Rational;
  readonly gap: Rational;
  /** Every member of S is ≤ a_n, so f(n + 1) = a_n. */
  readonly isUpper: boolean;
  /** Some member of S is ≥ a_n, so g(n + 1) = a_n. */
  readonly isLower: boolean;
}

/** Every member of S is ≤ a. */
export function everyBelow(set: CauchySasandoSet, candidate: Rational) {
  const bound = rationalOf(set.value);
  const whenEverySquareBelow = () => !less(candidate, ZERO) && lessOrEqual(bound, multiply(candidate, candidate));
  const whenBelowOrAtMost = () => lessOrEqual(bound, candidate);
  return (
    match(set.kind)
      // Every x with x < 0 or x² < k lies below a exactly when a ≥ 0 and a² ≥ k.
      .with("squareBelow", whenEverySquareBelow)
      .with("below", "atMost", whenBelowOrAtMost)
      .exhaustive()
  );
}

/** Some member of S is ≥ a. */
export function someAbove(set: CauchySasandoSet, candidate: Rational) {
  const bound = rationalOf(set.value);
  const whenSomeSquareAbove = () => less(candidate, ZERO) || less(multiply(candidate, candidate), bound);
  const whenBelow = () => less(candidate, bound);
  const whenAtMost = () => lessOrEqual(candidate, bound);
  return (
    match(set.kind)
      // If a < 0 or a² < k, then a itself is in S; otherwise every member is below a.
      .with("squareBelow", whenSomeSquareAbove)
      .with("below", whenBelow)
      .with("atMost", whenAtMost)
      .exhaustive()
  );
}

const row = (
  set: CauchySasandoSet,
  step: number,
  firstRational: Rational,
  secondRational: Rational
): CauchyBisectRow => {
  const rational = mid(firstRational, secondRational);
  return {
    step,
    upper: firstRational,
    lower: secondRational,
    midpoint: rational,
    gap: sub(firstRational, secondRational),
    isUpper: everyBelow(set, rational),
    isLower: someAbove(set, rational),
  };
};

/** The rows 0, …, steps of the tuning of S, from f(0) = p and g(0) = q. */
export function bisect(set: CauchySasandoSet, steps: number): CauchyBisectRow[] {
  const first = row(set, 0, rationalOf(set.top), rationalOf(set.bottom));
  const appendHalvedRow = (rows: CauchyBisectRow[], step: number) => {
    const previous = rows[rows.length - 1];
    return [
      ...rows,
      row(
        set,
        step,
        previous.isUpper ? previous.midpoint : previous.upper,
        previous.isLower ? previous.midpoint : previous.lower
      ),
    ];
  };
  return reduce(range(1, steps + 1), appendHalvedRow, [first]);
}

/** Where S's least upper bound lies, for drawing only: √k, or r. */
export const leastUpperBoundNumber = ({ kind, value }: CauchySasandoSet) =>
  kind === "squareBelow" ? Math.sqrt(toNumber(rationalOf(value))) : toNumber(rationalOf(value));

const SUBS = "₀₁₂₃₄₅₆₇₈₉";

const toSubscriptDigit = (digit: string) => SUBS[Number(digit)];
/** n written as a subscript, e.g. 12 → ₁₂. */
export const subscript = (integer: number) => String(integer).replace(/\d/g, toSubscriptDigit);
