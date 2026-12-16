import { clamp, last } from "lodash-es";
import type { Flow } from "./flow";
import { abs, mul, parse, sub } from "./rat";
import { below, candidate, rightDigit, tenth } from "./rules";
import { firstGate, valueAt, witness } from "./seq";
import type { SessionState } from "./state";
import { fill, num, styleOf } from "./text";
import type { DigitsStep, Labels, SettleStep } from "./types";

/**
 * Actions of the turn-by-turn steps. Settle: turn the peg to hear one more
 * pitch, put the gate after a heard turn, and listen; a wrong gate is broken
 * by a concrete pair of later turns, a right one is confirmed by the general
 * reason (never by the finitely many turns heard). Digits: strike a
 * candidate digit, then lock the largest one still below the note.
 */
export function createTuning(labels: Labels, state: SessionState, flow: Flow) {
  const settleStep = () => (flow.step().kind === "settle" ? (flow.step() as SettleStep) : null);
  const digitsStep = () => (flow.step().kind === "digits" ? (flow.step() as DigitsStep) : null);

  const turn = () => {
    const s = settleStep();
    if (!s || !flow.idle()) return;
    if (state.shown >= s.turns) return flow.toast(labels.turnMax, "info");
    state.shown += 1;
    state.witness = null;
    flow.spend();
    flow.sync();
  };

  const gate = (n: number) => {
    const s = settleStep();
    if (!s || !flow.idle()) return;
    if (n >= state.shown) return flow.toast(labels.notHeard, "info");
    Object.assign(state, { gate: n, witness: null });
    flow.sync();
  };

  const moveGate = (dir: -1 | 1) => gate(clamp((state.gate ?? state.shown - 1) + dir, 0, Math.max(0, state.shown - 1)));

  const listen = () => {
    const s = settleStep();
    if (!s || !flow.idle()) return;
    if (state.gate === null) return flow.toast(labels.gateFirst, "info");
    const l = state.gate;
    const eps = parse(s.eps);
    const w = witness(s.seq, eps, l);
    if (w) {
      state.witness = w;
      const [a, b] = [valueAt(s.seq, w[0]), valueAt(s.seq, w[1])];
      return flow.mistake(fill(labels.gateWrong, { m: w[0], n: w[1], a: num(labels, a, styleOf(s)), b: num(labels, b, styleOf(s)), d: num(labels, abs(sub(a, b)), styleOf(s)), eps: num(labels, eps), l }), l);
    }
    const min = firstGate(s.seq, eps) ?? l;
    const late = l > min ? ` ${fill(labels.gateLate, { min })}` : "";
    void flow.finish(`${fill(s.why, { l, eps: num(labels, eps), a: l + 1 })}${late}`, l);
  };

  const never = () => {
    const s = settleStep();
    if (!s || !flow.idle()) return;
    const eps = parse(s.eps);
    const min = firstGate(s.seq, eps);
    if (min === null) return void flow.finish(fill(s.why, { eps: num(labels, eps) }), null);
    flow.mistake(fill(labels.neverWrong, { min, eps: num(labels, eps) }), null);
  };

  const strike = (d: number) => {
    const s = digitsStep();
    const k = state.locked.length;
    if (!s || !flow.idle() || k > s.count) return;
    const low = below(candidate(last(state.locked) ?? state.locked[0], d, k), s.r);
    Object.assign(state, { cand: d, strikes: [...state.strikes, { d, low }] });
    flow.spend();
    flow.good(k, null, low ? labels.floatLow : labels.floatHigh);
  };

  const lock = () => {
    const s = digitsStep();
    const k = state.locked.length;
    if (!s || !flow.idle() || k > s.count) return;
    if (state.cand === null) return flow.toast(labels.lockNone, "info");
    const x = last(state.locked) ?? state.locked[0];
    const d = state.cand;
    const c = candidate(x, d, k);
    const vars = (cc: typeof c) => ({ c: num(labels, cc, "dec"), sq: num(labels, mul(cc, cc), "dec"), r: s.r, d, k });
    if (!below(c, s.r)) return flow.mistake(fill(labels.lockHigh, vars(c)), k);
    if (d !== rightDigit(x, k, s.r)) return flow.mistake(fill(labels.lockLow, { ...vars(candidate(x, d + 1, k)), d: d + 1 }), k);
    Object.assign(state, { locked: [...state.locked, c], strikes: [], cand: null });
    const text = fill(labels.lockRight, { d, x: num(labels, c, "dec"), k, band: num(labels, tenth(k)) });
    if (k < s.count) return flow.good(k, text);
    void flow.finish(`${text} ${fill(labels.digitsDone, { x: num(labels, c, "dec"), r: s.r })}`, k);
  };

  return { turn, gate, moveGate, listen, never, strike, lock };
}

export type Tuning = ReturnType<typeof createTuning>;
