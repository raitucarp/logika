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
export const ruleSet = (r: CutRule): QSet =>
  match(r.kind)
    .with("below", () => below(fromValue(r.x ?? NOUGHT)))
    .with("atMost", () => [{ lo: null, hi: closed(fromValue(r.x ?? NOUGHT)) }])
    .with("squareBelow", () => [{ lo: open(negSurd(r.n ?? 2)), hi: open(surd(r.n ?? 2)) }])
    .with("above", () => [{ lo: open(fromValue(r.x ?? NOUGHT)), hi: null }])
    .with("all", () => [{ lo: null, hi: null }])
    .with("empty", () => [])
    .with("gappy", () => [
      { lo: null, hi: open(fromValue(r.x ?? NOUGHT)) },
      { lo: closed(rat(frac(r.y?.p ?? 1, r.y?.q ?? 1))), hi: open(rat(frac(r.z?.p ?? 2, r.z?.q ?? 1))) },
    ])
    .exhaustive();

export type Verdict<W> = { ok: true; vacuous: boolean; w: W } | { ok: false; vacuous: false; w: W };

/** An open end that is a fraction is itself a dry mark: the neatest witness. */
const dryEnd = (e: End | null | undefined): Frac | null => (e && !e.closed && isRational(e.at) ? e.at.a : null);

/** Test 1 · non-empty and proper: one mark in, one mark out. */
export function nonEmptyProper(set: QSet): Verdict<{ member: Frac | null; outside: Frac | null; all: boolean }> {
  if (isNone(set)) return { ok: false, vacuous: false, w: { member: null, outside: null, all: false } };
  if (isAll(set)) return { ok: false, vacuous: false, w: { member: frac(0), outside: null, all: true } };
  const top = last(set);
  const low = head(set);
  const outside = top?.hi
    ? (dryEnd(top.hi) ?? between(top.hi.at, null))
    : (dryEnd(low?.lo) ?? between(null, low?.lo?.at ?? null));
  return { ok: true, vacuous: false, w: { member: low ? memberOf(low) : null, outside, all: false } };
}

/** Test 2 · initial: a mark p below a submerged mark q that stays dry, if there is one. */
export function initial(set: QSet): Verdict<{ p: Frac | null; q: Frac | null }> {
  const low = head(set);
  if (!low) return { ok: true, vacuous: true, w: { p: null, q: null } };
  if (low.lo) {
    const q = memberOf(low);
    return { ok: false, vacuous: false, w: { p: dryEnd(low.lo) ?? between(null, low.lo.at), q } };
  }
  const next = set[1];
  if (!next) return { ok: true, vacuous: false, w: { p: null, q: null } };
  const q = memberOf(next);
  const gapEnd = dryEnd(low.hi);
  const p = gapEnd && next.lo && cmpQ(gapEnd, next.lo.at) < 0 ? gapEnd : between(low.hi?.at ?? null, next.lo?.at ?? null);
  return { ok: false, vacuous: false, w: { p, q } };
}

/** Test 3 · no maximum: either the top mark, or a member and a higher member. */
export function noMax(set: QSet): Verdict<{ max: Frac | null; p: Frac | null; bigger: Frac | null }> {
  const top = last(set);
  if (!top) return { ok: true, vacuous: true, w: { max: null, p: null, bigger: null } };
  if (top.hi?.closed) return { ok: false, vacuous: false, w: { max: top.hi.at.a, p: null, bigger: null } };
  const p = nearTop(top);
  return { ok: true, vacuous: false, w: { max: null, p, bigger: p ? bigger(set, p) : null } };
}

/** All three tests at once, and whether the set is a cut. */
export function checkCut(set: QSet) {
  const one = nonEmptyProper(set);
  const two = initial(set);
  const three = noMax(set);
  return { one, two, three, isCut: one.ok && two.ok && three.ok };
}
