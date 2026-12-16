import { find, flatMap, isEmpty, map, some, uniqBy } from "lodash-es";
import { frac, type Frac } from "./cut-frac";
import { approxReal, cmpQ, isRational, rat, type Real } from "./cut-real";

/** One end of an interval: a level, included or not. `null` stands for the endless end (−∞ or +∞). */
export interface End {
  at: Real;
  closed: boolean;
}

/** The fractions strictly between `lo` and `hi`, plus the ends marked closed. */
export interface Interval {
  lo: End | null;
  hi: End | null;
}

/** A set of fractions drawn on the gauge: disjoint intervals from bottom to top (empty for ∅). */
export type QSet = Interval[];

export const open = (at: Real): End => ({ at, closed: false });
export const closed = (at: Real): End => ({ at, closed: true });

/** The cut of the level x: every fraction below x, x itself not included. */
export const below = (x: Real): QSet => [{ lo: null, hi: open(x) }];

export const inInterval = (iv: Interval, q: Frac) => {
  const lo = iv.lo === null ? 1 : cmpQ(q, iv.lo.at);
  const hi = iv.hi === null ? -1 : cmpQ(q, iv.hi.at);
  return (lo > 0 || (lo === 0 && !!iv.lo?.closed)) && (hi < 0 || (hi === 0 && !!iv.hi?.closed));
};

export const member = (set: QSet, q: Frac) => some(set, (iv) => inInterval(iv, q));
export const intervalOf = (set: QSet, q: Frac) => find(set, (iv) => inInterval(iv, q));

/** Denominators tried, simplest first, when a fraction is sought between two levels. */
const DENOMS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 25, 50, 100, 200, 500, 1000, 10000, 100000, 1000000];

/**
 * The simplest fraction c found with lo < c < hi (as approximate numbers) that passes `ok`, checked exactly by
 * `ok`; denominators grow until one fits. Null if none is found.
 */
export function findFrac(lo: number, hi: number, ok: (c: Frac) => boolean): Frac | null {
  const tries = flatMap(DENOMS, (d) => {
    const k = Math.floor(lo * d) + 1;
    return map([k, k + 1, k - 1], (j) => frac(j, d));
  });
  return find(uniqBy(tries, (c) => `${c.p}/${c.q}`), (c) => c.p / c.q > lo - 1e-9 && c.p / c.q < hi + 1e-9 && ok(c)) ?? null;
}

/** A simple fraction strictly between the levels lo and hi (`null` = endless on that side). */
export function between(lo: Real | null, hi: Real | null): Frac | null {
  if (lo === null && hi === null) return frac(0);
  if (lo === null) {
    const f = frac(Math.floor(approxReal(hi as Real)));
    return cmpQ(f, hi as Real) < 0 ? f : frac(f.p - 1);
  }
  if (hi === null) {
    const c = frac(Math.ceil(approxReal(lo)));
    return cmpQ(c, lo) > 0 ? c : frac(c.p + 1);
  }
  return findFrac(approxReal(lo), approxReal(hi), (c) => cmpQ(c, lo) > 0 && cmpQ(c, hi) < 0);
}

/** A member of the interval: its closed lower end if it has one that is a fraction, else a fraction inside. */
export const memberOf = (iv: Interval): Frac | null =>
  iv.lo?.closed && isRational(iv.lo.at) ? iv.lo.at.a : between(iv.lo?.at ?? null, iv.hi?.at ?? null);

/** A fraction just above p inside p's own interval (the witness that p is not the largest member). */
export const bigger = (set: QSet, p: Frac): Frac | null => {
  const iv = intervalOf(set, p);
  return iv ? between(rat(p), iv.hi?.at ?? null) : null;
};

/** A member near the top of the interval (just above the whole number under its upper end), for neat witnesses. */
export const nearTop = (iv: Interval): Frac | null => {
  if (!iv.hi) return memberOf(iv);
  const base = frac(Math.ceil(approxReal(iv.hi.at)) - 1);
  return iv.lo && cmpQ(base, iv.lo.at) < 0 ? memberOf(iv) : between(rat(base), iv.hi.at);
};

export const isAll = (set: QSet) => set.length === 1 && set[0].lo === null && set[0].hi === null;
export const isNone = (set: QSet) => isEmpty(set);
