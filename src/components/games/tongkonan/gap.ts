import { filter, maxBy, minBy } from "lodash-es";
import { cmp, isBelow, parseFrac, point, simplestBetween, valueOf, type Frac, type GapPoint } from "./frac";
import type { SetSpec } from "./types";

/**
 * Pure rules of the ruler. A mark below the gap point belongs to the set
 * (a round peg); a mark above it is an upper bound of the set (a square
 * peg). Ne' Lai answers a flag on an upper bound with a smaller upper
 * bound when there is one: for √2 always (the simplest fraction between √2
 * and the flag), for a fraction bound c only while the flag is above c, so
 * c itself is the least upper bound. Every answer also brings a decoy, the
 * simplest member above every known member, which a careless eye may take
 * for an upper bound.
 */

export const gapOf = (set: SetSpec): GapPoint => (set.kind === "root2" ? { kind: "root2" } : point(parseFrac(set.bound)));

/** Is the mark in the set (below the gap point)? */
export const isMember = (gapPoint: GapPoint, id: string) => isBelow(gapPoint, parseFrac(id));

/** A smaller upper bound than the flag, or null when the flag is already the least. */
export function beat(gapPoint: GapPoint, flag: string): Frac | null {
  const fraction = parseFrac(flag);
  if (gapPoint.kind === "frac") return cmp(fraction, gapPoint.at) > 0 ? gapPoint.at : null;
  return simplestBetween(gapPoint, point(fraction));
}

/** The simplest member above the highest known member. */
export function decoy(gapPoint: GapPoint, known: string[]): Frac | null {
  const top = maxBy(filter(known, (id) => isMember(gapPoint, id)), (id) => valueOf(parseFrac(id)));
  return top === undefined ? null : simplestBetween(point(parseFrac(top)), gapPoint);
}

/** Upper bounds among the marks that are smaller than the flag (the flag was not the least visible one). */
export function smallerBound(gapPoint: GapPoint, flag: string, marks: string[]): string | null {
  const fraction = parseFrac(flag);
  const lower = filter(marks, (id) => !isMember(gapPoint, id) && cmp(parseFrac(id), fraction) < 0);
  return minBy(lower, (id) => valueOf(parseFrac(id))) ?? null;
}

/** The ruler window after a round: the decoy at the left edge, the old flag near the right. */
export function zoomWindow(lo: number, hi: number) {
  const span = hi - lo;
  return { lo: lo - 0.08 * span, hi: hi + 0.12 * span };
}

/** The highest member mark and the lowest upper-bound mark among the marks (the two sides of the gap). */
export function gapSides(gapPoint: GapPoint, marks: string[]) {
  const below = filter(marks, (id) => isMember(gapPoint, id));
  const above = filter(marks, (id) => !isMember(gapPoint, id));
  return {
    below: maxBy(below, (id) => valueOf(parseFrac(id))) ?? null,
    above: minBy(above, (id) => valueOf(parseFrac(id))) ?? null,
  };
}

/** Where the gap point lies (a number for drawing only). */
export const gapValue = (gapPoint: GapPoint) => (gapPoint.kind === "root2" ? Math.SQRT2 : valueOf(gapPoint.at));
