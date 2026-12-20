import { filter, maxBy, minBy } from "lodash-es";
import {
  compare,
  isBelow,
  parseFraction,
  point,
  simplestBetween,
  valueOf,
  type Fraction,
  type GapPoint,
} from "./fraction";
import type { SetSpecification } from "./types";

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

export const gapOf = (set: SetSpecification): GapPoint =>
  set.kind === "root2" ? { kind: "root2" } : point(parseFraction(set.bound));

/** Is the mark in the set (below the gap point)? */
export const isMember = (gapPoint: GapPoint, id: string) => isBelow(gapPoint, parseFraction(id));

/** A smaller upper bound than the flag, or null when the flag is already the least. */
export function beat(gapPoint: GapPoint, flag: string): Fraction | null {
  const fraction = parseFraction(flag);
  if (gapPoint.kind === "frac") return compare(fraction, gapPoint.at) > 0 ? gapPoint.at : null;
  return simplestBetween(gapPoint, point(fraction));
}

const readValue = (id: string) => valueOf(parseFraction(id));

/** The simplest member above the highest known member. */
export function decoy(gapPoint: GapPoint, known: string[]): Fraction | null {
  const isMemberGapPoint = (id: string) => isMember(gapPoint, id);
  const top = maxBy(filter(known, isMemberGapPoint), readValue);
  return top === undefined ? null : simplestBetween(point(parseFraction(top)), gapPoint);
}

/** Upper bounds among the marks that are smaller than the flag (the flag was not the least visible one). */
export function smallerBound(gapPoint: GapPoint, flag: string, marks: string[]): string | null {
  const fraction = parseFraction(flag);
  const isSmallerBound = (id: string) => !isMember(gapPoint, id) && compare(parseFraction(id), fraction) < 0;
  const lower = filter(marks, isSmallerBound);
  return minBy(lower, readValue) ?? null;
}

/** The ruler window after a round: the decoy at the left edge, the old flag near the right. */
export function zoomWindow(low: number, high: number) {
  const span = high - low;
  return { low: low - 0.08 * span, high: high + 0.12 * span };
}

/** The highest member mark and the lowest upper-bound mark among the marks (the two sides of the gap). */
export function gapSides(gapPoint: GapPoint, marks: string[]) {
  const isMemberGapPoint = (id: string) => isMember(gapPoint, id);
  const below = filter(marks, isMemberGapPoint);
  const isNotMemberGapPoint = (id: string) => !isMember(gapPoint, id);
  const above = filter(marks, isNotMemberGapPoint);
  return {
    below: maxBy(below, readValue) ?? null,
    above: minBy(above, readValue) ?? null,
  };
}

/** Where the gap point lies (a number for drawing only). */
export const gapValue = (gapPoint: GapPoint) => (gapPoint.kind === "root2" ? Math.SQRT2 : valueOf(gapPoint.at));
