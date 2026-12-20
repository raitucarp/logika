import { constant, some } from "lodash-es";
import { match } from "ts-pattern";
import type { Board, Crate } from "./board";
import type { ShedOutcome } from "./rules";
import type { Outcome } from "./rules-outcomes";
import { lowest, multiplySlips, sameSlip } from "./slips";
import { fill, pairVariables, slipTex } from "./text";
import type { Labels, Specification, Slip } from "./types";
import type {
  WhenEarlyInput,
  WhenFarInput,
  WhenFarNoneInput,
  WhenMachineInput,
  WhenMachineStuckInput,
  WhenMergeInput,
  WhenMergeStuckInput,
  WhenPushInput,
  WhenSeaInput,
  WhenShedBusyInput,
  WhenShedInput,
  WhenShedWrongAndFlipInput,
  WhenWallInput,
} from "./messages-types";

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
const information = (text: string): Said => ({ text, tone: "info", isMistake: false });
const bad = (text: string): Said => ({ text, tone: "bad", isMistake: true });

/** Words for a pushed crate that stays in the hall. */
function pushed(
  labels: Labels,
  specification: Specification,
  crate: Crate,
  moved: Crate,
  isFirstKeep: boolean
): Said | null {
  const { born } = moved;
  const { drift, at } = crate;
  const { pads, goal } = specification;
  const { restored, shift, padDone, padInked, quayInked, firstKeep } = labels;
  const isMovedOntoPad = (slip: Slip) => sameSlip(slip, moved.at);
  const isOnPad = some(pads ?? [], isMovedOntoPad);
  if (moved.drift !== drift) {
    if (moved.drift === 0) return good(fill(restored, pairVariables(labels, born, moved.at)));
    return { ...information(fill(shift, pairVariables(labels, at, moved.at))), tone: "bad" };
  }
  if (isOnPad && moved.drift === 0) return good(fill(padDone, pairVariables(labels, born, moved.at)));
  if (isOnPad) return information(fill(padInked, pairVariables(labels, born, moved.at)));
  if (goal === "quay" && moved.drift !== 0 && (moved.at[0] === 0 || moved.at[1] === 0)) return information(quayInked);
  return isFirstKeep ? information(fill(firstKeep, pairVariables(labels, at, moved.at))) : null;
}

export function explain(
  labels: Labels,
  specification: Specification,
  outcome: Outcome,
  isCurrentlyFirstKeep: boolean
): Said | null {
  const { wallSea, wall, stuck, load, early, far, farNone, farInked, merge, mergeStuck, machineStuck, sea } = labels;
  const whenWall = ({ hasSea }: WhenWallInput) => information(hasSea ? wallSea : wall);
  const whenStuck = () => information(stuck);
  const whenSea = ({ crate, to }: WhenSeaInput) =>
    bad(fill(sea, { ...pairVariables(labels, crate.at, crate.at), n: Math.min(to[0], to[1]) }));
  const whenPush = ({ isLoaded, crate, moved }: WhenPushInput) =>
    isLoaded
      ? good(fill(load, { ...pairVariables(labels, crate.born, moved.at) }))
      : pushed(labels, specification, crate, moved, isCurrentlyFirstKeep);
  const whenEarly = ({ smaller, crate }: WhenEarlyInput) =>
    bad(
      fill(early, pairVariables(labels, smaller.drift === 0 ? smaller.at : lowest(smaller.base), lowest(crate.base)))
    );
  const whenFar = ({ crate, stall }: WhenFarInput) =>
    good(fill(far, pairVariables(labels, crate.born, (specification.far ?? [])[stall])));
  const whenFarNone = ({ crate }: WhenFarNoneInput) => bad(fill(farNone, pairVariables(labels, crate.at, crate.at)));
  const whenFarInked = () => information(farInked);
  const whenMerge = ({ crate, other, made }: WhenMergeInput) =>
    good(fill(merge, { ...pairVariables(labels, crate.at, other.at), r: slipTex(labels, made.at) }));
  const whenMergeStuck = ({ crate, other, to }: WhenMergeStuckInput) =>
    information(fill(mergeStuck, { ...pairVariables(labels, crate.at, other.at), r: slipTex(labels, to) }));
  const whenMachine = ({ crate, machine }: WhenMachineInput) =>
    good(
      fill(labels.machine, {
        ...pairVariables(labels, crate.at, machine.by),
        r: slipTex(labels, multiplySlips(crate.at, machine.by)),
      })
    );
  const whenMachineStuck = ({ crate, machine, to }: WhenMachineStuckInput) =>
    information(fill(machineStuck, { ...pairVariables(labels, crate.at, machine.by), r: slipTex(labels, to) }));
  return match(outcome)
    .with({ kind: "walk" }, constant(null))
    .with({ kind: "bump" }, constant(null))
    .with({ kind: "wall" }, whenWall)
    .with({ kind: "stuck" }, whenStuck)
    .with({ kind: "sea" }, whenSea)
    .with({ kind: "push" }, whenPush)
    .with({ kind: "early" }, whenEarly)
    .with({ kind: "far" }, whenFar)
    .with({ kind: "farNone" }, whenFarNone)
    .with({ kind: "farInked" }, whenFarInked)
    .with({ kind: "merge" }, whenMerge)
    .with({ kind: "mergeStuck" }, whenMergeStuck)
    .with({ kind: "machine" }, whenMachine)
    .with({ kind: "machineStuck" }, whenMachineStuck)
    .exhaustive();
}

export function explainShed(labels: Labels, shedOutcome: ShedOutcome): Said {
  const { shedFlip, shedBare, shedBusy } = labels;
  const whenShed = ({ shedNumber, made }: WhenShedInput) =>
    good(fill(labels.shed, { n: shedNumber, r: slipTex(labels, made.at) }));
  const whenShedWrongAndFlip = ({ shedNumber }: WhenShedWrongAndFlipInput) => bad(fill(shedFlip, { n: shedNumber }));
  const whenShedWrongAndBare = ({ shedNumber }: WhenShedWrongAndFlipInput) => bad(fill(shedBare, { n: shedNumber }));
  const whenShedBusy = ({ shedNumber, to }: WhenShedBusyInput) =>
    information(fill(shedBusy, { n: shedNumber, r: slipTex(labels, to) }));
  return match(shedOutcome)
    .with({ kind: "shed" }, whenShed)
    .with({ kind: "shedWrong", choice: "flip" }, whenShedWrongAndFlip)
    .with({ kind: "shedWrong", choice: "bare" }, whenShedWrongAndBare)
    .with({ kind: "shedBusy" }, whenShedBusy)
    .exhaustive();
}

/** A pad just filled by a step (for the burst), if any. */
export const filledPad = ({ pads }: Specification, { crates }: Board, after: Board) => {
  const isPadJustFilled = (slip: Slip) => {
    const isHonestCrateOnPad = ({ at, drift }: Crate) => sameSlip(at, slip) && drift === 0;
    return some(after.crates, isHonestCrateOnPad) && !some(crates, isHonestCrateOnPad);
  };
  return (pads ?? []).find(isPadJustFilled);
};
