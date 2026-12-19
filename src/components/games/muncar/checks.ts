import { find, flatMap } from "lodash-es";
import { toStars } from "../engine";
import { matches, sameSlip } from "./slips";
import type { Slip, Spec } from "./types";

/**
 * Mbah Sumi's ledger check: two slips match when a + d = c + b. A check
 * she can answer without adding (a slip against itself, a check already
 * done the other way round, or two matches that chain) is free: that is
 * reflexivity, symmetry and transitivity of the relation at work.
 */

export type How = "computed" | "again" | "reflexive" | "symmetric" | "transitive";

export interface Checked {
  readonly p: Slip;
  readonly q: Slip;
  readonly isOk: boolean;
}

export interface Verdict {
  readonly isOk: boolean;
  readonly how: How;
  /** a + d and c + b. */
  readonly left: number;
  readonly right: number;
  /** The middle slip of a chain (transitive). */
  readonly via?: Slip;
}

const known = (log: Checked[], slip: Slip, otherSlip: Slip) =>
  find(log, ({ p, q }) => (sameSlip(p, slip) && sameSlip(q, otherSlip)) || (sameSlip(p, otherSlip) && sameSlip(q, slip)));

const linked = (log: Checked[], slip: Slip, otherSlip: Slip) => known(log, slip, otherSlip)?.isOk === true;

export function check(log: Checked[], slip: Slip, otherSlip: Slip): Verdict {
  const sums = { left: slip[0] + otherSlip[1], right: otherSlip[0] + slip[1] };
  const isOk = matches(slip, otherSlip);
  if (sameSlip(slip, otherSlip)) return { isOk, how: "reflexive", ...sums };
  const before = find(log, ({ p, q }) => sameSlip(p, slip) && sameSlip(q, otherSlip));
  if (before) return { isOk, how: "again", ...sums };
  if (known(log, slip, otherSlip)) return { isOk, how: "symmetric", ...sums };
  const mid = find(flatMap(log, ({ p, q }) => [p, q]), (candidateSlip) => !sameSlip(candidateSlip, slip) && !sameSlip(candidateSlip, otherSlip) && linked(log, slip, candidateSlip) && linked(log, candidateSlip, otherSlip));
  if (isOk && mid) return { isOk, how: "transitive", via: mid, ...sums };
  return { isOk, how: "computed", ...sums };
}

/** Only checks that needed the sums count against Mbah Sumi's free checks. */
export const costs = ({ how }: Verdict) => how === "computed";

export interface Tally {
  moves: number;
  /** Corrections written on slips (balance-changing pushes), never erased by undo. */
  ink: number;
  mistakes: number;
  /** Checks that needed the sums. */
  checks: number;
}

/** Care: no mistake, no correction beyond need, no check beyond the free ones. */
export const careful = ({ ink, checks }: Spec, tally: Tally) => tally.mistakes === 0 && tally.ink <= ink && tally.checks <= checks;

/** One star for winning, one for care, one for staying within the target moves. */
export const starsFor = (spec: Spec, tally: Tally): 1 | 2 | 3 => toStars(1 + (careful(spec, tally) ? 1 : 0) + (tally.moves <= spec.par ? 1 : 0));
