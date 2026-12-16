import { match, P } from "ts-pattern";
import { gcd, isInt, norm, qadd, qmul, qneg, type Q } from "./numbers";
import type { Build, Rep } from "./types";

/**
 * How each builder carries out a lever on its own record. Slips follow the
 * chapter's definitions: [a, b] + [c, d] = [a + c, b + d] and
 * [a, b] × [c, d] = [ac + bd, ad + bc], so adding n is adding [n, 0] and
 * adding −n is adding [0, n]; "frac" follows [p, q] + [c, d] = [pd + qc, qd]
 * and [p, q] × [c, d] = [pc, qd]. "Ringkas" strikes out what a record carries
 * twice (in-and-out pairs, a common factor) and never changes the number.
 */

export type Op = { op: "add" | "mul"; by: Q } | { op: "neg" } | { op: "ringkas" };

const isSlip = (b: Build) => b === "slip" || b === "slipAlt";

/** The number a record names. */
export const valueOf = (build: Build, rep: Rep): Q =>
  isSlip(build) ? [rep[0] - rep[1], 1] : norm(rep);

/** The plainest record of a value: [n, 0] or [0, n] for slips, lowest terms otherwise. */
export const canonical = (build: Build, v: Q): Rep => (isSlip(build) ? (v[0] >= 0 ? [v[0], 0] : [0, -v[0]]) : norm(v));

/** Does the builder's world contain the natural numbers themselves? */
export const holdsNat = (build: Build) => build === "signed";

/** How full the raft is (compared with its capacity). */
export const loadOf = (build: Build, rep: Rep) =>
  isSlip(build) ? rep[0] + rep[1] : build === "frac" ? Math.max(Math.abs(rep[0]), Math.abs(rep[1])) : 0;

const slipTimes = (rep: Rep, k: number): Rep => (k >= 0 ? [rep[0] * k, rep[1] * k] : [rep[1] * -k, rep[0] * -k]);

function slipApply(rep: Rep, op: Op): Rep | null {
  return match(op)
    .with({ op: "add" }, ({ by }) => (!isInt(by) ? null : by[0] >= 0 ? ([rep[0] + by[0], rep[1]] as Rep) : ([rep[0], rep[1] - by[0]] as Rep)))
    .with({ op: "mul" }, ({ by }) => (isInt(by) ? slipTimes(rep, by[0]) : null))
    .with({ op: "neg" }, () => [rep[1], rep[0]] as Rep)
    .with({ op: "ringkas" }, () => {
      const m = Math.min(rep[0], rep[1]);
      return [rep[0] - m, rep[1] - m] as Rep;
    })
    .exhaustive();
}

function fracApply(rep: Rep, op: Op): Rep {
  return match(op)
    .with({ op: "add" }, ({ by }) => [rep[0] * by[1] + rep[1] * by[0], rep[1] * by[1]] as Rep)
    .with({ op: "mul" }, ({ by }) => [rep[0] * by[0], rep[1] * by[1]] as Rep)
    .with({ op: "neg" }, () => [-rep[0], rep[1]] as Rep)
    .with({ op: "ringkas" }, () => {
      const g = gcd(rep[0], rep[1]) || 1;
      return [rep[0] / g + 0, rep[1] / g] as Rep;
    })
    .exhaustive();
}

export function valueApply(rep: Rep, op: Op): Rep {
  return match(op)
    .with({ op: "add" }, ({ by }) => qadd(rep, by))
    .with({ op: "mul" }, ({ by }) => qmul(rep, by))
    .with({ op: "neg" }, () => qneg(rep))
    .with({ op: "ringkas" }, () => rep)
    .exhaustive();
}

/** The record after the lever, or null when the lever means nothing to this builder. */
export const applyOp = (build: Build, rep: Rep, op: Op): Rep | null =>
  match(build)
    .with(P.union("slip", "slipAlt"), () => slipApply(rep, op))
    .with("frac", () => fracApply(rep, op))
    .otherwise(() => valueApply(rep, op));

/** Does `ringkas` change this record? */
export const canTidy = (build: Build, rep: Rep) => {
  const next = applyOp(build, rep, { op: "ringkas" });
  return !!next && (next[0] !== rep[0] || next[1] !== rep[1]);
};
