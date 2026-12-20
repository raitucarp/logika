import { head, last } from "lodash-es";
import { match } from "ts-pattern";
import type { CutRule } from "@/data/schema/cuts-lab";
import { fraction, type Fraction } from "./cut-fraction";
import { compareFractionToReal, fromValue, isRational, rational, type Real } from "./cut-real";
import {
  below,
  between,
  bigger,
  closed,
  isAll,
  isNone,
  memberOf,
  nearTop,
  open,
  type End,
  type FractionSet,
} from "./cut-set";

const NOUGHT = { rational: { numerator: 0, denominator: 1 } };
const surd = (radicand: number): Real => ({ rationalPart: fraction(0), surdCoefficient: fraction(1), radicand });
const negativeSurd = (radicand: number): Real => ({
  rationalPart: fraction(0),
  surdCoefficient: fraction(-1),
  radicand,
});

const whenAll = () => [{ low: null, high: null }];
const whenEmpty = () => [];

/** The set of marks a rule proposes. */
export const ruleSet = ({ kind, x, squareLimit, y, z }: CutRule): FractionSet => {
  const whenBelow = () => below(fromValue(x ?? NOUGHT));
  const whenAtMost = () => [{ low: null, high: closed(fromValue(x ?? NOUGHT)) }];
  const whenSquareBelow = () => [{ low: open(negativeSurd(squareLimit ?? 2)), high: open(surd(squareLimit ?? 2)) }];
  const whenAbove = () => [{ low: open(fromValue(x ?? NOUGHT)), high: null }];
  const whenGappy = () => [
    { low: null, high: open(fromValue(x ?? NOUGHT)) },
    {
      low: closed(rational(fraction(y?.numerator ?? 1, y?.denominator ?? 1))),
      high: open(rational(fraction(z?.numerator ?? 2, z?.denominator ?? 1))),
    },
  ];
  return match(kind)
    .with("below", whenBelow)
    .with("atMost", whenAtMost)
    .with("squareBelow", whenSquareBelow)
    .with("above", whenAbove)
    .with("all", whenAll)
    .with("empty", whenEmpty)
    .with("gappy", whenGappy)
    .exhaustive();
};

export type Verdict<Witness> =
  { isOk: true; isVacuous: boolean; witness: Witness } | { isOk: false; isVacuous: false; witness: Witness };

/** An open end that is a fraction is itself a dry mark: the neatest witness. */
const dryEnd = (end: End | null | undefined): Fraction | null =>
  end && !end.isClosed && isRational(end.at) ? end.at.rationalPart : null;

/** Test 1 · non-empty and proper: one mark in, one mark out. */
export function nonEmptyProper(
  set: FractionSet
): Verdict<{ member: Fraction | null; outside: Fraction | null; isEverything: boolean }> {
  if (isNone(set))
    return { isOk: false, isVacuous: false, witness: { member: null, outside: null, isEverything: false } };
  if (isAll(set))
    return { isOk: false, isVacuous: false, witness: { member: fraction(0), outside: null, isEverything: true } };
  const top = last(set);
  const low = head(set);
  const outside = top?.high
    ? (dryEnd(top.high) ?? between(top.high.at, null))
    : (dryEnd(low?.low) ?? between(null, low?.low?.at ?? null));
  return {
    isOk: true,
    isVacuous: false,
    witness: { member: low ? memberOf(low) : null, outside, isEverything: false },
  };
}

/** Test 2 · initial: a mark p below a submerged mark q that stays dry, if there is one. */
export function initial(set: FractionSet): Verdict<{ dryMark: Fraction | null; submergedMark: Fraction | null }> {
  const low = head(set);
  if (!low) return { isOk: true, isVacuous: true, witness: { dryMark: null, submergedMark: null } };
  if (low.low) {
    const member = memberOf(low);
    return {
      isOk: false,
      isVacuous: false,
      witness: { dryMark: dryEnd(low.low) ?? between(null, low.low.at), submergedMark: member },
    };
  }
  const next = set[1];
  if (!next) return { isOk: true, isVacuous: false, witness: { dryMark: null, submergedMark: null } };
  const member = memberOf(next);
  const gapEnd = dryEnd(low.high);
  const dryMark =
    gapEnd && next.low && compareFractionToReal(gapEnd, next.low.at) < 0
      ? gapEnd
      : between(low.high?.at ?? null, next.low?.at ?? null);
  return { isOk: false, isVacuous: false, witness: { dryMark, submergedMark: member } };
}

/** Test 3 · no maximum: either the top mark, or a member and a higher member. */
export function noMax(
  set: FractionSet
): Verdict<{ max: Fraction | null; member: Fraction | null; bigger: Fraction | null }> {
  const top = last(set);
  if (!top) return { isOk: true, isVacuous: true, witness: { max: null, member: null, bigger: null } };
  if (top.high?.isClosed)
    return { isOk: false, isVacuous: false, witness: { max: top.high.at.rationalPart, member: null, bigger: null } };
  const member = nearTop(top);
  return { isOk: true, isVacuous: false, witness: { max: null, member, bigger: member ? bigger(set, member) : null } };
}

/** All three tests at once, and whether the set is a cut. */
export function checkCut(set: FractionSet) {
  const one = nonEmptyProper(set);
  const two = initial(set);
  const three = noMax(set);
  return { one, two, three, isCut: one.isOk && two.isOk && three.isOk };
}
