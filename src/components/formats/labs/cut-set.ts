import { find, flatMap, isEmpty, map, some, uniqBy } from "lodash-es";
import { fraction, type Fraction } from "./cut-fraction";
import { approximateReal, compareFractionToReal, isRational, rational, type Real } from "./cut-real";

/** One end of an interval: a level, included or not. `null` stands for the endless end (−∞ or +∞). */
export interface End {
  readonly at: Real;
  readonly isClosed: boolean;
}

/** The fractions strictly between `lo` and `hi`, plus the ends marked closed. */
export interface Interval {
  readonly low: End | null;
  readonly high: End | null;
}

/** A set of fractions drawn on the gauge: disjoint intervals from bottom to top (empty for ∅). */
export type FractionSet = Interval[];

export const open = (at: Real): End => ({ at, isClosed: false });
export const closed = (at: Real): End => ({ at, isClosed: true });

/** The cut of the level x: every fraction below x, x itself not included. */
export const below = (x: Real): FractionSet => [{ low: null, high: open(x) }];

export const inInterval = (interval: Interval, fraction: Fraction) => {
  const low = interval.low === null ? 1 : compareFractionToReal(fraction, interval.low.at);
  const high = interval.high === null ? -1 : compareFractionToReal(fraction, interval.high.at);
  return (
    (low > 0 || (low === 0 && !!interval.low?.isClosed)) && (high < 0 || (high === 0 && !!interval.high?.isClosed))
  );
};

export const member = (set: FractionSet, fraction: Fraction) => {
  const containsFraction = (interval: Interval) => inInterval(interval, fraction);
  return some(set, containsFraction);
};
export const intervalOf = (set: FractionSet, fraction: Fraction) => {
  const containsFraction = (interval: Interval) => inInterval(interval, fraction);
  return find(set, containsFraction);
};

/** Denominators tried, simplest first, when a fraction is sought between two levels. */
const DENOMS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 25, 50, 100, 200, 500, 1000, 10000, 100000, 1000000];

type IsFittingFunction = (fraction: Fraction) => boolean;

/**
 * The simplest fraction c found with lo < c < hi (as approximate numbers) that passes `isFitting`, checked
 * exactly; denominators grow until one fits. Null if none is found.
 */
export function findFraction(low: number, high: number, isFitting: IsFittingFunction): Fraction | null {
  const createTry = (denom: number) => {
    const firstNumerator = Math.floor(low * denom) + 1;
    const createNearbyFraction = (numerator: number) => fraction(numerator, denom);
    return map([firstNumerator, firstNumerator + 1, firstNumerator - 1], createNearbyFraction);
  };
  const tries = flatMap(DENOMS, createTry);
  const writeFractionKey = ({ numerator, denominator }: Fraction) => `${numerator}/${denominator}`;
  const isFittingBetween = (fraction: Fraction) =>
    fraction.numerator / fraction.denominator > low - 1e-9 &&
    fraction.numerator / fraction.denominator < high + 1e-9 &&
    isFitting(fraction);
  return find(uniqBy(tries, writeFractionKey), isFittingBetween) ?? null;
}

/** A simple fraction strictly between the levels lo and hi (`null` = endless on that side). */
export function between(low: Real | null, high: Real | null): Fraction | null {
  if (high === null) {
    if (low === null) return fraction(0);
    const otherFraction = fraction(Math.ceil(approximateReal(low)));
    return compareFractionToReal(otherFraction, low) > 0 ? otherFraction : fraction(otherFraction.numerator + 1);
  }
  if (low === null) {
    const otherFraction = fraction(Math.floor(approximateReal(high)));
    return compareFractionToReal(otherFraction, high) < 0 ? otherFraction : fraction(otherFraction.numerator - 1);
  }
  const isStrictlyBetween = (fraction: Fraction) =>
    compareFractionToReal(fraction, low) > 0 && compareFractionToReal(fraction, high) < 0;
  return findFraction(approximateReal(low), approximateReal(high), isStrictlyBetween);
}

/** A member of the interval: its closed lower end if it has one that is a fraction, else a fraction inside. */
export const memberOf = ({ low, high }: Interval): Fraction | null =>
  low?.isClosed && isRational(low.at) ? low.at.rationalPart : between(low?.at ?? null, high?.at ?? null);

/** A fraction just above p inside p's own interval (the witness that p is not the largest member). */
export const bigger = (set: FractionSet, fraction: Fraction): Fraction | null => {
  const interval = intervalOf(set, fraction);
  return interval ? between(rational(fraction), interval.high?.at ?? null) : null;
};

/** A member near the top of the interval (just above the whole number under its upper end), for neat witnesses. */
export const nearTop = (interval: Interval): Fraction | null => {
  if (!interval.high) return memberOf(interval);
  const base = fraction(Math.ceil(approximateReal(interval.high.at)) - 1);
  return interval.low && compareFractionToReal(base, interval.low.at) < 0
    ? memberOf(interval)
    : between(rational(base), interval.high.at);
};

export const isAll = (set: FractionSet) => set.length === 1 && set[0].low === null && set[0].high === null;
export const isNone = (set: FractionSet) => isEmpty(set);
