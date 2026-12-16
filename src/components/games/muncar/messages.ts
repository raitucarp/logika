import { some } from "lodash-es";
import { match } from "ts-pattern";
import type { Board, Crate } from "./board";
import type { Outcome, ShedOutcome } from "./rules";
import { lowest, mulSlips, sameSlip } from "./slips";
import { fill, pairVars, slipTex } from "./text";
import type { Labels, Spec } from "./types";

/**
 * What Mbah Sumi says after a step: every message names the slips and
 * shows the sums, so each success and each mistake is explained by the
 * rule itself (a + d = c + b, adding and multiplying slips, a + d ≤ b + c,
 * n ↦ ⟨n, 0⟩, and no count below zero).
 */

export interface Said {
  text: string;
  tone: "good" | "bad" | "info";
  mistake: boolean;
}

const good = (text: string): Said => ({ text, tone: "good", mistake: false });
const info = (text: string): Said => ({ text, tone: "info", mistake: false });
const bad = (text: string): Said => ({ text, tone: "bad", mistake: true });

/** Words for a pushed crate that stays in the hall. */
function pushed(labels: Labels, spec: Spec, crate: Crate, moved: Crate, firstKeep: boolean): Said | null {
  const onPad = some(spec.pads ?? [], (p) => sameSlip(p, moved.at));
  if (moved.drift !== crate.drift) {
    if (moved.drift === 0) return good(fill(labels.restored, pairVars(labels, moved.born, moved.at)));
    return { ...info(fill(labels.shift, pairVars(labels, crate.at, moved.at))), tone: "bad" };
  }
  if (onPad && moved.drift === 0) return good(fill(labels.padDone, pairVars(labels, moved.born, moved.at)));
  if (onPad) return info(fill(labels.padInked, pairVars(labels, moved.born, moved.at)));
  if (spec.goal === "quay" && moved.drift !== 0 && (moved.at[0] === 0 || moved.at[1] === 0)) return info(labels.quayInked);
  return firstKeep ? info(fill(labels.firstKeep, pairVars(labels, crate.at, moved.at))) : null;
}

export function explain(labels: Labels, spec: Spec, o: Outcome, firstKeep: boolean): Said | null {
  return match(o)
    .with({ kind: "walk" }, () => null)
    .with({ kind: "bump" }, () => null)
    .with({ kind: "wall" }, (x) => info(x.sea ? labels.wallSea : labels.wall))
    .with({ kind: "stuck" }, () => info(labels.stuck))
    .with({ kind: "sea" }, (x) => bad(fill(labels.sea, { ...pairVars(labels, x.crate.at, x.crate.at), n: Math.min(x.to[0], x.to[1]) })))
    .with({ kind: "push" }, (x) =>
      x.loaded ? good(fill(labels.load, { ...pairVars(labels, x.crate.born, x.moved.at) })) : pushed(labels, spec, x.crate, x.moved, firstKeep)
    )
    .with({ kind: "early" }, (x) => bad(fill(labels.early, pairVars(labels, x.smaller.drift === 0 ? x.smaller.at : lowest(x.smaller.base), lowest(x.crate.base)))))
    .with({ kind: "far" }, (x) => good(fill(labels.far, pairVars(labels, x.crate.born, (spec.far ?? [])[x.stall]))))
    .with({ kind: "farNone" }, (x) => bad(fill(labels.farNone, pairVars(labels, x.crate.at, x.crate.at))))
    .with({ kind: "farInked" }, () => info(labels.farInked))
    .with({ kind: "merge" }, (x) => good(fill(labels.merge, { ...pairVars(labels, x.crate.at, x.other.at), r: slipTex(labels, x.made.at) })))
    .with({ kind: "mergeStuck" }, (x) => info(fill(labels.mergeStuck, { ...pairVars(labels, x.crate.at, x.other.at), r: slipTex(labels, x.to) })))
    .with({ kind: "machine" }, (x) =>
      good(fill(labels.machine, { ...pairVars(labels, x.crate.at, x.machine.by), r: slipTex(labels, mulSlips(x.crate.at, x.machine.by)) }))
    )
    .with({ kind: "machineStuck" }, (x) => info(fill(labels.machineStuck, { ...pairVars(labels, x.crate.at, x.machine.by), r: slipTex(labels, x.to) })))
    .exhaustive();
}

export function explainShed(labels: Labels, o: ShedOutcome): Said {
  return match(o)
    .with({ kind: "shed" }, (x) => good(fill(labels.shed, { n: x.n, r: slipTex(labels, x.made.at) })))
    .with({ kind: "shedWrong", choice: "flip" }, (x) => bad(fill(labels.shedFlip, { n: x.n })))
    .with({ kind: "shedWrong", choice: "bare" }, (x) => bad(fill(labels.shedBare, { n: x.n })))
    .with({ kind: "shedBusy" }, (x) => info(fill(labels.shedBusy, { n: x.n, r: slipTex(labels, x.to) })))
    .exhaustive();
}

/** A pad just filled by a step (for the burst), if any. */
export const filledPad = (spec: Spec, before: Board, after: Board) =>
  (spec.pads ?? []).find((p) => some(after.crates, (c) => sameSlip(c.at, p) && c.drift === 0) && !some(before.crates, (c) => sameSlip(c.at, p) && c.drift === 0));
