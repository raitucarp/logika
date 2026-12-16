import { fromPairs, map } from "lodash-es";
import { match } from "ts-pattern";
import { gapOf, isMember } from "./gap";
import { cutsToBottom, laidOpposite, parseClaim } from "./rules";
import { zoneOf, type SessionState } from "./state";
import type { Spec } from "./types";

/** Puts the session state in the opening position of step `i`. */
export function setupStep(spec: Spec, state: SessionState, i: number) {
  const s = spec.steps[i];
  Object.assign(state, { step: i, zone: zoneOf(spec, i), hover: null, flash: null, busy: false, cuts: 0, par: 0 });
  match(s)
    .with({ kind: "lay" }, (x) => Object.assign(state, { claim: parseClaim(x.claim), placed: [], revealed: false }))
    .with({ kind: "compare" }, () => Object.assign(state, { revealed: false }))
    .with({ kind: "descend" }, () =>
      Object.assign(state, {
        revealed: true,
        placed: laidOpposite(state.placed) ? state.placed : [0, 2],
        need: cutsToBottom(state.claim),
        descents: 0,
        pickO: false,
        pickB: null,
        guessed: false,
      })
    )
    .with({ kind: "parity" }, (x) =>
      Object.assign(state, { claimIdx: 0, claim: parseClaim(x.claims[0]), parF: "unknown", parP: "unknown", placed: [], revealed: false })
    )
    .with({ kind: "sort" }, (x) =>
      Object.assign(state, { lo: x.lo, hi: x.hi, marks: x.marks, seen: x.marks, pegs: {}, gap: { kind: "root2" }, flag: null, tool: "test", par: x.par, cord: false, gold: false })
    )
    .with({ kind: "least" }, (x) =>
      Object.assign(state, { lo: x.lo, hi: x.hi, marks: x.marks, seen: x.marks, pegs: {}, gap: gapOf(x.set), flag: null, rounds: 0, tool: "flag", par: x.par, cord: false, gold: false })
    )
    .with({ kind: "choice" }, () => undefined)
    .with({ kind: "fill" }, (x) => {
      const gap = { kind: "root2" as const };
      const pegs = fromPairs(map(x.marks, (id) => [id, isMember(gap, id) ? "below" : "above"]));
      Object.assign(state, { lo: x.lo, hi: x.hi, marks: x.marks, seen: x.marks, pegs, gap, flag: null, gold: false, cord: false });
    })
    .exhaustive();
}
