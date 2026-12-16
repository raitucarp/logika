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
  const kindOf = (id: string): Peg => (isMember(state.gap, id) ? "below" : "above");
  /** Why a mark lies where it lies, in tiles (or against the bound). */
  const reason = (id: string) => {
    const f = parseFrac(id);
    const vars = { x: shownFrac(id), ...squares(f), bound: state.gap.kind === "frac" ? shownFrac(`${state.gap.at.p}/${state.gap.at.q}`) : "" };
    const key = state.gap.kind === "frac" ? (kindOf(id) === "below" ? "whyBelowBound" : "whyAboveBound") : f.p < 0n ? "whyNegative" : kindOf(id) === "below" ? "whyBelow" : "whyAbove";
    return fill(labels[key], { ...vars, sq: String(vars.sq), twice: String(vars.twice) });
  };
  const plant = (id: string, peg: Peg) => (state.pegs = { ...state.pegs, [id]: peg });
  const allPegged = () => every(state.marks, (id) => state.pegs[id] !== undefined);
  /** Every mark is pegged: the diagonal is laid along the ruler, its end in the gap. */
  const sorted = (id: string) => {
    state.cord = true;
    void flow.finish(labels.sortDone, at(id), 2.8);
  };

  const test = (id: string) => {
    if (state.pegs[id]) return flow.toast(fill(labels.known, { x: shownFrac(id) }), "info");
    state.cuts += 1;
    plant(id, kindOf(id));
    state.flash = { ids: [id], tone: "good" };
    flow.good(at(id), labels.floatCut);
    flow.toast(reason(id), "info");
    if (flow.step().kind === "sort" && allPegged()) sorted(id);
  };

  const peg = (id: string, want: Peg) => {
    if (state.pegs[id] === want) return;
    const right = kindOf(id);
    plant(id, right);
    if (right !== want) return flow.mistake(fill(labels.wrongPeg, { why: reason(id) }), at(id), { ids: [id], tone: "bad" });
    state.flash = { ids: [id], tone: "good" };
    flow.good(at(id), labels.floatOk);
    if (allPegged()) sorted(id);
  };

  /** Ne' Lai answers a flag; the ruler zooms to the new marks. */
  const reply = async (step: LeastStep, id: string) => {
    const a = answer(state.gap, id, state.seen);
    if (!a) return flow.finish(fill(labels.huntLeast, { x: shownFrac(id) }), at(id), 3);
    const over = huntOver(step, state.rounds, true);
    state.busy = true;
    if (!over) flow.toast(labels.huntBeaten, "info");
    flow.sync();
    await tween.wait(0.6);
    Object.assign(state, { marks: a.window.marks, seen: a.seen });
    await tween.to(state, { lo: a.window.lo, hi: a.window.hi }, 1.1);
    state.busy = false;
    flow.sync();
    if (over) void flow.finish(fill(labels.huntForever, { x: shownFrac(a.better) }), at(a.better), 3);
  };

  const flag = (step: LeastStep, id: string) => {
    if (state.flag === id) return;
    if (isMember(state.gap, id)) {
      plant(id, "below");
      return flow.mistake(fill(labels.flagMember, { why: reason(id) }), at(id), { ids: [id], tone: "bad" });
    }
    if (state.flag && cmp(parseFrac(id), parseFrac(state.flag)) > 0) return flow.waste(fill(labels.flagBigger, { x: shownFrac(id), f: shownFrac(state.flag) }));
    const smaller = smallerBound(state.gap, id, state.marks);
    if (smaller) {
      plant(smaller, "above");
      state.flash = { ids: [smaller], tone: "good" };
      return flow.waste(fill(labels.flagNotLeast, { x: shownFrac(id), y: shownFrac(smaller), why: reason(smaller) }));
    }
    plant(id, "above");
    Object.assign(state, { flag: id, rounds: state.rounds + 1, flash: { ids: [id], tone: "good" } });
    flow.good(at(id), labels.floatFlag);
    void reply(step, id);
  };

  const click = (id: string) => {
    if (!flow.idle()) return;
    const measuring = state.tool === "test";
    match(flow.step())
      .with({ kind: "sort" }, () => (measuring ? test(id) : peg(id, state.tool === "above" ? "above" : "below")))
      .with({ kind: "least" }, (s) => (measuring ? test(id) : flag(s, id)))
      .with({ kind: "fill" }, () => flow.toast(fill(labels.fillOnMark, { x: shownFrac(id) }), "info"))
      .otherwise(() => undefined);
  };

  const setTool = (tool: Tool) => {
    state.tool = tool;
    flow.sync();
  };

  /** The gold peg: only the gap between the round and the square pegs takes it. */
  const gold = (value: number | null) => {
    if (!flow.idle() || flow.step().kind !== "fill") return;
    const sides = gapSides(state.gap, state.marks);
    const lo = sides.below ? valueOf(parseFrac(sides.below)) : -Infinity;
    const hi = sides.above ? valueOf(parseFrac(sides.above)) : Infinity;
    if (value !== null && (value <= lo || value >= hi)) return flow.toast(labels.fillMiss, "info");
    Object.assign(state, { gold: true, cord: true });
    void flow.finish(labels.fillDone, new THREE.Vector3(0, 0.6, 0), 2.6);
  };

  return { click, setTool, gold, test };
}

export type Marks = ReturnType<typeof createMarks>;
