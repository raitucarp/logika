import { head, last } from "lodash-es";
import { match } from "ts-pattern";
import type { CutRule } from "@/data/schema/cuts-lab";
import { frac, type Frac } from "./cut-frac";
import { cmpQ, fromValue, isRational, rat, type Real } from "./cut-real";
import { below, between, bigger, closed, isAll, isNone, memberOf, nearTop, open, type End, type QSet } from "./cut-set";

const NOUGHT = { rat: { p: 0, q: 1 } };
const surd = (n: number): Real => ({ a: frac(0), b: frac(1), n });
const negSurd = (n: number): Real => ({ a: frac(0), b: frac(-1), n });

/** The set of marks a rule proposes. */
export const ruleSet = ({ kind, x, n, y, z }: CutRule): QSet =>
  match(kind)
    .with("below", () => below(fromValue(x ?? NOUGHT)))
    .with("atMost", () => [{ lo: null, hi: closed(fromValue(x ?? NOUGHT)) }])
    .with("squareBelow", () => [{ lo: open(negSurd(n ?? 2)), hi: open(surd(n ?? 2)) }])
    .with("above", () => [{ lo: open(fromValue(x ?? NOUGHT)), hi: null }])
    .with("all", () => [{ lo: null, hi: null }])
    .with("empty", () => [])
    .with("gappy", () => [
      { lo: null, hi: open(fromValue(x ?? NOUGHT)) },
      { lo: closed(rat(frac(y?.p ?? 1, y?.q ?? 1))), hi: open(rat(frac(z?.p ?? 2, z?.q ?? 1))) },
    ])
    .exhaustive();

export type Verdict<W> = { isOk: true; isVacuous: boolean; w: W } | { isOk: false; isVacuous: false; w: W };

/** An open end that is a fraction is itself a dry mark: the neatest witness. */
const dryEnd = (e: End | null | undefined): Frac | null => (e && !e.isClosed && isRational(e.at) ? e.at.a : null);

/** Test 1 · non-empty and proper: one mark in, one mark out. */
export function nonEmptyProper(set: QSet): Verdict<{ member: Frac | null; outside: Frac | null; isEverything: boolean }> {
  if (isNone(set)) return { isOk: false, isVacuous: false, w: { member: null, outside: null, isEverything: false } };
  if (isAll(set)) return { isOk: false, isVacuous: false, w: { member: frac(0), outside: null, isEverything: true } };
  const top = last(set);
  const low = head(set);
  const outside = top?.hi
    ? (dryEnd(top.hi) ?? between(top.hi.at, null))
    : (dryEnd(low?.lo) ?? between(null, low?.lo?.at ?? null));
  return { isOk: true, isVacuous: false, w: { member: low ? memberOf(low) : null, outside, isEverything: false } };
}

/** Test 2 · initial: a mark p below a submerged mark q that stays dry, if there is one. */
export function initial(set: QSet): Verdict<{ p: Frac | null; q: Frac | null }> {
  const low = head(set);
  if (!low) return { isOk: true, isVacuous: true, w: { p: null, q: null } };
  if (low.lo) {
    const q = memberOf(low);
    return { isOk: false, isVacuous: false, w: { p: dryEnd(low.lo) ?? between(null, low.lo.at), q } };
  }
  const next = set[1];
  if (!next) return { isOk: true, isVacuous: false, w: { p: null, q: null } };
  const q = memberOf(next);
  const gapEnd = dryEnd(low.hi);
  const p = gapEnd && next.lo && cmpQ(gapEnd, next.lo.at) < 0 ? gapEnd : between(low.hi?.at ?? null, next.lo?.at ?? null);
  return { isOk: false, isVacuous: false, w: { p, q } };
}

/** Test 3 · no maximum: either the top mark, or a member and a higher member. */
export function noMax(set: QSet): Verdict<{ max: Frac | null; p: Frac | null; bigger: Frac | null }> {
  const top = last(set);
  if (!top) return { isOk: true, isVacuous: true, w: { max: null, p: null, bigger: null } };
  if (top.hi?.isClosed) return { isOk: false, isVacuous: false, w: { max: top.hi.at.a, p: null, bigger: null } };
  const p = nearTop(top);
  return { isOk: true, isVacuous: false, w: { max: null, p, bigger: p ? bigger(set, p) : null } };
}

/** All three tests at once, and whether the set is a cut. */
export function checkCut(set: QSet) {
  const one = nonEmptyProper(set);
  const two = initial(set);
  const three = noMax(set);
  return { one, two, three, isCut: one.isOk && two.isOk && three.isOk };
}
