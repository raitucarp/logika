import * as THREE from "three";
import { every } from "lodash-es";
import { match } from "ts-pattern";
import type { Tweener } from "../engine";
import { cmp, parseFrac, shownFrac, squares, valueOf } from "./frac";
import { gapSides, isMember, smallerBound } from "./gap";
import type { Peg } from "./mark";
import { answer, huntOver } from "./rounds";
import type { Flow } from "./flow";
import type { SessionState, Tool } from "./state";
import { fill } from "./text";
import type { Labels, LeastStep } from "./types";

/**
 * The ruler actions: measuring a mark (a cut that shows p² against 2q², or
 * p against the fraction bound), planting round and square pegs, the flag
 * of the least-upper-bound hunt with Ne' Lai's answers and the zoom, and
 * the gold peg of the real line in the gap.
 */
export function createMarks(labels: Labels, state: SessionState, flow: Flow, tween: Tweener, at: (id: string) => THREE.Vector3 | null) {
  const { wait, to } = tween;
  const { finish, toast, good, mistake, sync, waste, idle } = flow;
  const { sortDone, known, floatCut, wrongPeg, floatOk, huntLeast, huntBeaten, huntForever, flagMember, flagBigger, flagNotLeast, floatFlag, fillOnMark, fillMiss, fillDone } = labels;
  const kindOf = (id: string): Peg => (isMember(state.gap, id) ? "below" : "above");
  /** Why a mark lies where it lies, in tiles (or against the bound). */
  const reason = (id: string) => {
    const fraction = parseFrac(id);
    const vars = { x: shownFrac(id), ...squares(fraction), bound: state.gap.kind === "frac" ? shownFrac(`${state.gap.at.p}/${state.gap.at.q}`) : "" };
    const key = match(state)
      .when(() => state.gap.kind === "frac", () => kindOf(id) === "below" ? "whyBelowBound" : "whyAboveBound")
      .when(() => fraction.p < 0n, () => "whyNegative" as const)
      .when(() => kindOf(id) === "below", () => "whyBelow" as const)
      .otherwise(() => "whyAbove" as const);
    return fill(labels[key], { ...vars, sq: String(vars.sq), twice: String(vars.twice) });
  };
  const plant = (id: string, peg: Peg) => (state.pegs = { ...state.pegs, [id]: peg });
  const allPegged = () => every(state.marks, (id) => state.pegs[id] !== undefined);
  /** Every mark is pegged: the diagonal is laid along the ruler, its end in the gap. */
  const sorted = (id: string) => {
    state.hasCord = true;
    void finish(sortDone, at(id), 2.8);
  };

  const test = (id: string) => {
    if (state.pegs[id]) return toast(fill(known, { x: shownFrac(id) }), "info");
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

  /** Ne' Lai answers a flag; the ruler zooms to the new marks. */
  const reply = async (step: LeastStep, id: string) => {
    const currentAnswer = answer(state.gap, id, state.seen);
    if (!currentAnswer) return finish(fill(huntLeast, { x: shownFrac(id) }), at(id), 3);
    const isOver = huntOver(step, state.rounds, true);
    state.isBusy = true;
    if (!isOver) toast(huntBeaten, "info");
    sync();
    await wait(0.6);
    Object.assign(state, { marks: currentAnswer.window.marks, seen: currentAnswer.seen });
    await to(state, { lo: currentAnswer.window.lo, hi: currentAnswer.window.hi }, 1.1);
    state.isBusy = false;
    sync();
    if (isOver) void finish(fill(huntForever, { x: shownFrac(currentAnswer.better) }), at(currentAnswer.better), 3);
  };

  const flag = (step: LeastStep, id: string) => {
    if (state.flag === id) return;
    if (isMember(state.gap, id)) {
      plant(id, "below");
      return mistake(fill(flagMember, { why: reason(id) }), at(id), { ids: [id], tone: "bad" });
    }
    if (state.flag && cmp(parseFrac(id), parseFrac(state.flag)) > 0) return waste(fill(flagBigger, { x: shownFrac(id), f: shownFrac(state.flag) }));
    const smaller = smallerBound(state.gap, id, state.marks);
    if (smaller) {
      plant(smaller, "above");
      state.flash = { ids: [smaller], tone: "good" };
      return waste(fill(flagNotLeast, { x: shownFrac(id), y: shownFrac(smaller), why: reason(smaller) }));
    }
    plant(id, "above");
    Object.assign(state, { flag: id, rounds: state.rounds + 1, flash: { ids: [id], tone: "good" } });
    good(at(id), floatFlag);
    void reply(step, id);
  };

  const click = (id: string) => {
    if (!idle()) return;
    const isMeasuring = state.tool === "test";
    match(flow.step())
      .with({ kind: "sort" }, () => (isMeasuring ? test(id) : peg(id, state.tool === "above" ? "above" : "below")))
      .with({ kind: "least" }, (leastStep) => (isMeasuring ? test(id) : flag(leastStep, id)))
      .with({ kind: "fill" }, () => toast(fill(fillOnMark, { x: shownFrac(id) }), "info"))
      .otherwise(() => undefined);
  };

  const setTool = (tool: Tool) => {
    state.tool = tool;
    sync();
  };

  /** The gold peg: only the gap between the round and the square pegs takes it. */
  const gold = (value: number | null) => {
    if (!idle() || flow.step().kind !== "fill") return;
    const sides = gapSides(state.gap, state.marks);
    const lo = sides.below ? valueOf(parseFrac(sides.below)) : -Infinity;
    const hi = sides.above ? valueOf(parseFrac(sides.above)) : Infinity;
    if (value !== null && (value <= lo || value >= hi)) return toast(fillMiss, "info");
    Object.assign(state, { isGolden: true, hasCord: true });
    void finish(fillDone, new THREE.Vector3(0, 0.6, 0), 2.6);
  };

  return { click, setTool, gold, test };
}

export type Marks = ReturnType<typeof createMarks>;
