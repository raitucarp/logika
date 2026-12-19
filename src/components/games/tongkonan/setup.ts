import { fromPairs, map } from "lodash-es";
import { match } from "ts-pattern";
import { gapOf, isMember } from "./gap";
import { cutsToBottom, laidOpposite, parseClaim } from "./rules";
import { zoneOf, type SessionState } from "./state";
import type { Spec } from "./types";

/** Puts the session state in the opening position of step `i`. */
export function setupStep(spec: Spec, state: SessionState, index: number) {
  const step = spec.steps[index];
  Object.assign(state, { step: index, zone: zoneOf(spec, index), hover: null, flash: null, isBusy: false, cuts: 0, par: 0 });
  match(step)
    .with({ kind: "lay" }, ({ claim }) => Object.assign(state, { claim: parseClaim(claim), placed: [], isRevealed: false }))
    .with({ kind: "compare" }, () => Object.assign(state, { isRevealed: false }))
    .with({ kind: "descend" }, () =>
      Object.assign(state, {
        isRevealed: true,
        placed: laidOpposite(state.placed) ? state.placed : [0, 2],
        need: cutsToBottom(state.claim),
        descents: 0,
        isPickingO: false,
        pickB: null,
        isGuessed: false,
      })
    )
    .with({ kind: "parity" }, ({ claims }) =>
      Object.assign(state, { claimIdx: 0, claim: parseClaim(claims[0]), parF: "unknown", parP: "unknown", placed: [], isRevealed: false })
    )
    .with({ kind: "sort" }, ({ lo, hi, marks, par }) =>
      Object.assign(state, { lo, hi, marks, seen: marks, pegs: {}, gap: { kind: "root2" }, flag: null, tool: "test", par, hasCord: false, isGolden: false })
    )
    .with({ kind: "least" }, ({ lo, hi, marks, set, par }) =>
      Object.assign(state, { lo, hi, marks, seen: marks, pegs: {}, gap: gapOf(set), flag: null, rounds: 0, tool: "flag", par, hasCord: false, isGolden: false })
    )
    .with({ kind: "choice" }, () => undefined)
    .with({ kind: "fill" }, (fillStep) => {
      const gap = { kind: "root2" as const };
      const pegs = fromPairs(map(fillStep.marks, (id) => [id, isMember(gap, id) ? "below" : "above"]));
      Object.assign(state, { lo: fillStep.lo, hi: fillStep.hi, marks: fillStep.marks, seen: fillStep.marks, pegs, gap, flag: null, isGolden: false, hasCord: false });
    })
    .exhaustive();
}
