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
  readonly text: string;
  readonly tone: "good" | "bad" | "info";
  readonly isMistake: boolean;
}

const good = (text: string): Said => ({ text, tone: "good", isMistake: false });
const info = (text: string): Said => ({ text, tone: "info", isMistake: false });
const bad = (text: string): Said => ({ text, tone: "bad", isMistake: true });

/** Words for a pushed crate that stays in the hall. */
function pushed(labels: Labels, spec: Spec, crate: Crate, moved: Crate, isFirstKeep: boolean): Said | null {
  const { born } = moved;
  const { drift, at } = crate;
  const { pads, goal } = spec;
  const { restored, shift, padDone, padInked, quayInked, firstKeep } = labels;
  const isOnPad = some(pads ?? [], (slip) => sameSlip(slip, moved.at));
  if (moved.drift !== drift) {
    if (moved.drift === 0) return good(fill(restored, pairVars(labels, born, moved.at)));
    return { ...info(fill(shift, pairVars(labels, at, moved.at))), tone: "bad" };
  }
  if (isOnPad && moved.drift === 0) return good(fill(padDone, pairVars(labels, born, moved.at)));
  if (isOnPad) return info(fill(padInked, pairVars(labels, born, moved.at)));
  if (goal === "quay" && moved.drift !== 0 && (moved.at[0] === 0 || moved.at[1] === 0)) return info(quayInked);
  return isFirstKeep ? info(fill(firstKeep, pairVars(labels, at, moved.at))) : null;
}

export function explain(labels: Labels, spec: Spec, outcome: Outcome, isCurrentlyFirstKeep: boolean): Said | null {
  const { wallSea, wall, stuck, load, early, far, farNone, farInked, merge, mergeStuck, machineStuck, sea } = labels;
  return match(outcome)
    .with({ kind: "walk" }, () => null)
    .with({ kind: "bump" }, () => null)
    .with({ kind: "wall" }, ({ hasSea }) => info(hasSea ? wallSea : wall))
    .with({ kind: "stuck" }, () => info(stuck))
    .with({ kind: "sea" }, ({ crate, to }) => bad(fill(sea, { ...pairVars(labels, crate.at, crate.at), n: Math.min(to[0], to[1]) })))
    .with({ kind: "push" }, ({ isLoaded, crate, moved }) =>
      isLoaded ? good(fill(load, { ...pairVars(labels, crate.born, moved.at) })) : pushed(labels, spec, crate, moved, isCurrentlyFirstKeep)
    )
    .with({ kind: "early" }, ({ smaller, crate }) => bad(fill(early, pairVars(labels, smaller.drift === 0 ? smaller.at : lowest(smaller.base), lowest(crate.base)))))
    .with({ kind: "far" }, ({ crate, stall }) => good(fill(far, pairVars(labels, crate.born, (spec.far ?? [])[stall]))))
    .with({ kind: "farNone" }, ({ crate }) => bad(fill(farNone, pairVars(labels, crate.at, crate.at))))
    .with({ kind: "farInked" }, () => info(farInked))
    .with({ kind: "merge" }, ({ crate, other, made }) => good(fill(merge, { ...pairVars(labels, crate.at, other.at), r: slipTex(labels, made.at) })))
    .with({ kind: "mergeStuck" }, ({ crate, other, to }) => info(fill(mergeStuck, { ...pairVars(labels, crate.at, other.at), r: slipTex(labels, to) })))
    .with({ kind: "machine" }, ({ crate, machine }) =>
      good(fill(labels.machine, { ...pairVars(labels, crate.at, machine.by), r: slipTex(labels, mulSlips(crate.at, machine.by)) }))
    )
    .with({ kind: "machineStuck" }, ({ crate, machine, to }) => info(fill(machineStuck, { ...pairVars(labels, crate.at, machine.by), r: slipTex(labels, to) })))
    .exhaustive();
}

export function explainShed(labels: Labels, shedOutcome: ShedOutcome): Said {
  const { shedFlip, shedBare, shedBusy } = labels;
  return match(shedOutcome)
    .with({ kind: "shed" }, ({ n, made }) => good(fill(labels.shed, { n, r: slipTex(labels, made.at) })))
    .with({ kind: "shedWrong", choice: "flip" }, ({ n }) => bad(fill(shedFlip, { n })))
    .with({ kind: "shedWrong", choice: "bare" }, ({ n }) => bad(fill(shedBare, { n })))
    .with({ kind: "shedBusy" }, ({ n, to }) => info(fill(shedBusy, { n, r: slipTex(labels, to) })))
    .exhaustive();
}

/** A pad just filled by a step (for the burst), if any. */
export const filledPad = ({ pads }: Spec, { crates }: Board, after: Board) =>
  (pads ?? []).find((slip) => some(after.crates, ({ at, drift }) => sameSlip(at, slip) && drift === 0) && !some(crates, ({ at, drift }) => sameSlip(at, slip) && drift === 0));
