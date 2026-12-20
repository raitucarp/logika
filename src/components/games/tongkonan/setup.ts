import { constant, fromPairs, map } from "lodash-es";
import { match } from "ts-pattern";
import { gapOf, isMember } from "./gap";
import { cutsToBottom, laidOpposite, parseClaim } from "./rules";
import { zoneOf, type SessionState } from "./state";
import type { Specification, LayStep, ParityStep, SortStep, LeastStep, FillStep } from "./types";

/** Puts the session state in the opening position of step `i`. */
export function setupStep(specification: Specification, state: SessionState, index: number) {
  const step = specification.steps[index];
  Object.assign(state, {
    step: index,
    zone: zoneOf(specification, index),
    hover: null,
    flash: null,
    isBusy: false,
    cuts: 0,
    par: 0,
  });
  const whenLay = ({ claim }: LayStep) =>
    Object.assign(state, { claim: parseClaim(claim), placed: [], isRevealed: false });
  const whenCompare = () => Object.assign(state, { isRevealed: false });
  const whenDescend = () =>
    Object.assign(state, {
      isRevealed: true,
      placed: laidOpposite(state.placed) ? state.placed : [0, 2],
      need: cutsToBottom(state.claim),
      descents: 0,
      isPickingOverlap: false,
      pickedCorner: null,
      isGuessed: false,
    });
  const whenParity = ({ claims }: ParityStep) =>
    Object.assign(state, {
      claimIndex: 0,
      claim: parseClaim(claims[0]),
      floorParity: "unknown",
      panelParity: "unknown",
      placed: [],
      isRevealed: false,
    });
  const whenSort = ({ low, high, marks, par }: SortStep) =>
    Object.assign(state, {
      low,
      high,
      marks,
      seen: marks,
      pegs: {},
      gap: { kind: "root2" },
      flag: null,
      tool: "test",
      par,
      hasCord: false,
      isGolden: false,
    });
  const whenLeast = ({ low, high, marks, set, par }: LeastStep) =>
    Object.assign(state, {
      low,
      high,
      marks,
      seen: marks,
      pegs: {},
      gap: gapOf(set),
      flag: null,
      rounds: 0,
      tool: "flag",
      par,
      hasCord: false,
      isGolden: false,
    });
  const whenFill = (fillStep: FillStep) => {
    const gap = { kind: "root2" as const };
    const createPeg = (id: string): [string, string] => [id, isMember(gap, id) ? "below" : "above"];
    const pegs = fromPairs(map(fillStep.marks, createPeg));
    Object.assign(state, {
      low: fillStep.low,
      high: fillStep.high,
      marks: fillStep.marks,
      seen: fillStep.marks,
      pegs,
      gap,
      flag: null,
      isGolden: false,
      hasCord: false,
    });
  };
  match(step)
    .with({ kind: "lay" }, whenLay)
    .with({ kind: "compare" }, whenCompare)
    .with({ kind: "descend" }, whenDescend)
    .with({ kind: "parity" }, whenParity)
    .with({ kind: "sort" }, whenSort)
    .with({ kind: "least" }, whenLeast)
    .with({ kind: "choice" }, constant(undefined))
    .with({ kind: "fill" }, whenFill)
    .exhaustive();
}
