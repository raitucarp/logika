import { clamp, last } from "lodash-es";
import type { Flow } from "./flow";
import { abs, mul, parse, sub } from "./rat";
import { below, candidate, rightDigit, tenth } from "./rules";
import { firstGate, valueAt, witness } from "./seq";
import type { SessionState } from "./state";
import { fill, num, styleOf } from "./text";
import type { Labels } from "./types";

/**
 * Actions of the turn-by-turn steps. Settle: turn the peg to hear one more
 * pitch, put the gate after a heard turn, and listen; a wrong gate is broken
 * by a concrete pair of later turns, a right one is confirmed by the general
 * reason (never by the finitely many turns heard). Digits: strike a
 * candidate digit, then lock the largest one still below the note.
 */
export function createTuning(labels: Labels, state: SessionState, flow: Flow) {
  const { idle, toast, spend, sync, mistake, finish, good } = flow;
  const { turnMax, notHeard, gateFirst, gateWrong, gateLate, neverWrong, floatLow, floatHigh, lockNone, lockHigh, lockLow, lockRight, digitsDone } = labels;
  const settleStep = () => {
    const step = flow.step();
    return step.kind === "settle" ? step : null;
  };
  const digitsStep = () => {
    const step = flow.step();
    return step.kind === "digits" ? step : null;
  };

  const turn = () => {
    const s = settleStep();
    if (!s || !idle()) return;
    if (state.shown >= s.turns) return toast(turnMax, "info");
    state.shown += 1;
    state.witness = null;
    spend();
    sync();
  };

  const gate = (n: number) => {
    const s = settleStep();
    if (!s || !idle()) return;
    if (n >= state.shown) return toast(notHeard, "info");
    Object.assign(state, { gate: n, witness: null });
    sync();
  };

  const moveGate = (direction: -1 | 1) => gate(clamp((state.gate ?? state.shown - 1) + direction, 0, Math.max(0, state.shown - 1)));

  const listen = () => {
    const s = settleStep();
    if (!s || !idle()) return;
    if (state.gate === null) return toast(gateFirst, "info");
    const { gate } = state;
    const eps = parse(s.eps);
    const w = witness(s.seq, eps, gate);
    if (w) {
      state.witness = w;
      const [a, b] = [valueAt(s.seq, w[0]), valueAt(s.seq, w[1])];
      return mistake(fill(gateWrong, { m: w[0], n: w[1], a: num(labels, a, styleOf(s)), b: num(labels, b, styleOf(s)), d: num(labels, abs(sub(a, b)), styleOf(s)), eps: num(labels, eps), l: gate }), gate);
    }
    const min = firstGate(s.seq, eps) ?? gate;
    const late = gate > min ? ` ${fill(gateLate, { min })}` : "";
    void finish(`${fill(s.why, { l: gate, eps: num(labels, eps), a: gate + 1 })}${late}`, gate);
  };

  const never = () => {
    const s = settleStep();
    if (!s || !idle()) return;
    const eps = parse(s.eps);
    const min = firstGate(s.seq, eps);
    if (min === null) return void finish(fill(s.why, { eps: num(labels, eps) }), null);
    mistake(fill(neverWrong, { min, eps: num(labels, eps) }), null);
  };

  const strike = (d: number) => {
    const currentDigitsStep = digitsStep();
    const k = state.locked.length;
    if (!currentDigitsStep || !idle() || k > currentDigitsStep.count) return;
    const isLow = below(candidate(last(state.locked) ?? state.locked[0], d, k), currentDigitsStep.r);
    Object.assign(state, { cand: d, strikes: [...state.strikes, { d, isLow }] });
    spend();
    good(k, null, isLow ? floatLow : floatHigh);
  };

  const lock = () => {
    const currentDigitsStep = digitsStep();
    const k = state.locked.length;
    if (!currentDigitsStep || !idle() || k > currentDigitsStep.count) return;
    if (state.cand === null) return toast(lockNone, "info");
    const rational = last(state.locked) ?? state.locked[0];
    const { cand } = state;
    const currentRational = candidate(rational, cand, k);
    const vars = (otherRational: typeof currentRational) => ({ c: num(labels, otherRational, "dec"), sq: num(labels, mul(otherRational, otherRational), "dec"), r: currentDigitsStep.r, d: cand, k });
    if (!below(currentRational, currentDigitsStep.r)) return mistake(fill(lockHigh, vars(currentRational)), k);
    if (cand !== rightDigit(rational, k, currentDigitsStep.r)) return mistake(fill(lockLow, { ...vars(candidate(rational, cand + 1, k)), d: cand + 1 }), k);
    Object.assign(state, { locked: [...state.locked, currentRational], strikes: [], cand: null });
    const text = fill(lockRight, { d: cand, x: num(labels, currentRational, "dec"), k, band: num(labels, tenth(k)) });
    if (k < currentDigitsStep.count) return good(k, text);
    void finish(`${text} ${fill(digitsDone, { x: num(labels, currentRational, "dec"), r: currentDigitsStep.r })}`, k);
  };

  return { turn, gate, moveGate, listen, never, strike, lock };
}

export type Tuning = ReturnType<typeof createTuning>;
