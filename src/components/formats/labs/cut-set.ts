import { find, flatMap, isEmpty, map, some, uniqBy } from "lodash-es";
import { frac, type Frac } from "./cut-frac";
import { approxReal, cmpQ, isRational, rat, type Real } from "./cut-real";

/** One end of an interval: a level, included or not. `null` stands for the endless end (−∞ or +∞). */
export interface End {
  readonly at: Real;
  readonly isClosed: boolean;
}

/** The fractions strictly between `lo` and `hi`, plus the ends marked closed. */
export interface Interval {
  readonly lo: End | null;
  readonly hi: End | null;
}

/** A set of fractions drawn on the gauge: disjoint intervals from bottom to top (empty for ∅). */
export type QSet = Interval[];

export const open = (at: Real): End => ({ at, isClosed: false });
export const closed = (at: Real): End => ({ at, isClosed: true });

/** The cut of the level x: every fraction below x, x itself not included. */
export const below = (x: Real): QSet => [{ lo: null, hi: open(x) }];

export const inInterval = (iv: Interval, q: Frac) => {
  const lo = iv.lo === null ? 1 : cmpQ(q, iv.lo.at);
  const hi = iv.hi === null ? -1 : cmpQ(q, iv.hi.at);
  return (lo > 0 || (lo === 0 && !!iv.lo?.isClosed)) && (hi < 0 || (hi === 0 && !!iv.hi?.isClosed));
};

export const member = (set: QSet, q: Frac) => some(set, (iv) => inInterval(iv, q));
export const intervalOf = (set: QSet, q: Frac) => find(set, (iv) => inInterval(iv, q));

/** Denominators tried, simplest first, when a fraction is sought between two levels. */
const DENOMS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 25, 50, 100, 200, 500, 1000, 10000, 100000, 1000000];

/**
 * The simplest fraction c found with lo < c < hi (as approximate numbers) that passes `isFitting`, checked
 * exactly; denominators grow until one fits. Null if none is found.
 */
export function findFrac(lo: number, hi: number, isFitting: (c: Frac) => boolean): Frac | null {
  const tries = flatMap(DENOMS, (d) => {
    const k = Math.floor(lo * d) + 1;
    return map([k, k + 1, k - 1], (j) => frac(j, d));
  });
  return find(uniqBy(tries, ({ p, q }) => `${p}/${q}`), (c) => c.p / c.q > lo - 1e-9 && c.p / c.q < hi + 1e-9 && isFitting(c)) ?? null;
}

/** A simple fraction strictly between the levels lo and hi (`null` = endless on that side). */
export function between(lo: Real | null, hi: Real | null): Frac | null {
  if (hi === null) {
    if (lo === null) return frac(0);
    const c = frac(Math.ceil(approxReal(lo)));
    return cmpQ(c, lo) > 0 ? c : frac(c.p + 1);
  }
  if (lo === null) {
    const f = frac(Math.floor(approxReal(hi)));
    return cmpQ(f, hi) < 0 ? f : frac(f.p - 1);
  }
  return findFrac(approxReal(lo), approxReal(hi), (c) => cmpQ(c, lo) > 0 && cmpQ(c, hi) < 0);
}

/** A member of the interval: its closed lower end if it has one that is a fraction, else a fraction inside. */
export const memberOf = ({ lo, hi }: Interval): Frac | null =>
  lo?.isClosed && isRational(lo.at) ? lo.at.a : between(lo?.at ?? null, hi?.at ?? null);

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
