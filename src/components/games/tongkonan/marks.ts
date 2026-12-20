import * as THREE from "three";
import { constant, every } from "lodash-es";
import { match } from "ts-pattern";
import type { Tweener } from "../engine";
import { parseFraction, shownFraction, squares, valueOf } from "./fraction";
import { gapSides, isMember } from "./gap";
import type { Peg } from "./mark";
import type { Flow } from "./flow";
import type { SessionState, Tool } from "./state";
import { fill } from "./text";
import type { Labels, LeastStep } from "./types";
import type { AtFunction } from "./hunt-reply";
import { createHuntReply } from "./hunt-reply";

const whenNegative = () => "whyNegative" as const;
const whenBelow = () => "whyBelow" as const;
const otherwiseKey = () => "whyAbove" as const;

/**
 * The ruler actions: measuring a mark (a cut that shows p² against 2q², or
 * p against the fraction bound), planting round and square pegs, the flag
 * of the least-upper-bound hunt with Ne' Lai's answers and the zoom, and
 * the gold peg of the real line in the gap.
 */
export function createMarks(labels: Labels, state: SessionState, flow: Flow, tween: Tweener, at: AtFunction) {
  const { wait, to } = tween;
  const { finish, toast, good, mistake, synchronize, waste, idle } = flow;
  const {
    sortDone,
    known,
    floatCut,
    wrongPeg,
    floatOk,
    huntLeast,
    huntBeaten,
    huntForever,
    flagMember,
    flagBigger,
    flagNotLeast,
    floatFlag,
    fillOnMark,
    fillMiss,
    fillDone,
  } = labels;
  const kindOf = (id: string): Peg => (isMember(state.gap, id) ? "below" : "above");
  /** Why a mark lies where it lies, in tiles (or against the bound). */
  const reason = (id: string) => {
    const fraction = parseFraction(id);
    const variables = {
      x: shownFraction(id),
      ...squares(fraction),
      bound: state.gap.kind === "frac" ? shownFraction(`${state.gap.at.numerator}/${state.gap.at.denominator}`) : "",
    };
    const whenFraction = () => (kindOf(id) === "below" ? "whyBelowBound" : "whyAboveBound");
    const isNegative = () => fraction.numerator < 0n;
    const isBelow = () => kindOf(id) === "below";
    const key = match(state)
      .when(constant(state.gap.kind === "frac"), whenFraction)
      .when(isNegative, whenNegative)
      .when(isBelow, whenBelow)
      .otherwise(otherwiseKey);
    return fill(labels[key], { ...variables, sq: String(variables.sq), twice: String(variables.twice) });
  };
  const plant = (id: string, peg: Peg) => (state.pegs = { ...state.pegs, [id]: peg });
  const allPegged = () => {
    const isPeggedMark = (id: string) => state.pegs[id] !== undefined;
    return every(state.marks, isPeggedMark);
  };
  /** Every mark is pegged: the diagonal is laid along the ruler, its end in the gap. */
  const sorted = (id: string) => {
    state.hasCord = true;
    void finish(sortDone, at(id), 2.8);
  };

  const test = (id: string) => {
    if (state.pegs[id]) return toast(fill(known, { x: shownFraction(id) }), "info");
    state.cuts += 1;
    plant(id, kindOf(id));
    state.flash = { ids: [id], tone: "good" };
    good(at(id), floatCut);
    toast(reason(id), "info");
    if (flow.step().kind === "sort" && allPegged()) sorted(id);
  };

  const peg = (id: string, want: Peg) => {
    if (state.pegs[id] === want) return;
    const right = kindOf(id);
    plant(id, right);
    if (right !== want) return mistake(fill(wrongPeg, { why: reason(id) }), at(id), { ids: [id], tone: "bad" });
    state.flash = { ids: [id], tone: "good" };
    good(at(id), floatOk);
    if (allPegged()) sorted(id);
  };
  const { flag } = createHuntReply({
    state,
    finish,
    huntLeast,
    at,
    toast,
    huntBeaten,
    synchronize,
    wait,
    to,
    huntForever,
    plant,
    mistake,
    flagMember,
    reason,
    waste,
    flagBigger,
    flagNotLeast,
    good,
    floatFlag,
  });

  const click = (id: string) => {
    if (!idle()) return;
    const isMeasuring = state.tool === "test";
    const whenSort = () => (isMeasuring ? test(id) : peg(id, state.tool === "above" ? "above" : "below"));
    const whenLeast = (leastStep: LeastStep) => (isMeasuring ? test(id) : flag(leastStep, id));
    const whenFill = () => toast(fill(fillOnMark, { x: shownFraction(id) }), "info");
    match(flow.step())
      .with({ kind: "sort" }, whenSort)
      .with({ kind: "least" }, whenLeast)
      .with({ kind: "fill" }, whenFill)
      .otherwise(constant(undefined));
  };

  const setTool = (tool: Tool) => {
    state.tool = tool;
    synchronize();
  };

  /** The gold peg: only the gap between the round and the square pegs takes it. */
  const gold = (value: number | null) => {
    if (!idle() || flow.step().kind !== "fill") return;
    const sides = gapSides(state.gap, state.marks);
    const low = sides.below ? valueOf(parseFraction(sides.below)) : -Infinity;
    const high = sides.above ? valueOf(parseFraction(sides.above)) : Infinity;
    if (value !== null && (value <= low || value >= high)) return toast(fillMiss, "info");
    Object.assign(state, { isGolden: true, hasCord: true });
    void finish(fillDone, new THREE.Vector3(0, 0.6, 0), 2.6);
  };

  return { click, setTool, gold, test };
}

export type Marks = ReturnType<typeof createMarks>;
