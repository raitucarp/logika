import { find, flatMap } from "lodash-es";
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
  p: Slip;
  q: Slip;
  ok: boolean;
}

export interface Verdict {
  ok: boolean;
  how: How;
  /** a + d and c + b. */
  left: number;
  right: number;
  /** The middle slip of a chain (transitive). */
  via?: Slip;
}

const known = (log: Checked[], p: Slip, q: Slip) =>
  find(log, (c) => (sameSlip(c.p, p) && sameSlip(c.q, q)) || (sameSlip(c.p, q) && sameSlip(c.q, p)));

const linked = (log: Checked[], p: Slip, q: Slip) => known(log, p, q)?.ok === true;

export function check(log: Checked[], p: Slip, q: Slip): Verdict {
  const sums = { left: p[0] + q[1], right: q[0] + p[1] };
  const ok = matches(p, q);
  if (sameSlip(p, q)) return { ok, how: "reflexive", ...sums };
  const before = find(log, (c) => sameSlip(c.p, p) && sameSlip(c.q, q));
  if (before) return { ok, how: "again", ...sums };
  if (known(log, p, q)) return { ok, how: "symmetric", ...sums };
  const mid = find(flatMap(log, (c) => [c.p, c.q]), (r) => !sameSlip(r, p) && !sameSlip(r, q) && linked(log, p, r) && linked(log, r, q));
  if (ok && mid) return { ok, how: "transitive", via: mid, ...sums };
  return { ok, how: "computed", ...sums };
}

/** Only checks that needed the sums count against Mbah Sumi's free checks. */
export const costs = (v: Verdict) => v.how === "computed";

export interface Tally {
  moves: number;
  /** Corrections written on slips (balance-changing pushes), never erased by undo. */
  ink: number;
  mistakes: number;
  /** Checks that needed the sums. */
  checks: number;
}

/** Care: no mistake, no correction beyond need, no check beyond the free ones. */
export const careful = (spec: Spec, t: Tally) => t.mistakes === 0 && t.ink <= spec.ink && t.checks <= spec.checks;

/** One star for winning, one for care, one for staying within the target moves. */
export const starsFor = (spec: Spec, t: Tally): 1 | 2 | 3 => (1 + (careful(spec, t) ? 1 : 0) + (t.moves <= spec.par ? 1 : 0)) as 1 | 2 | 3;
