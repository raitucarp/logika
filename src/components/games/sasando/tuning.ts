import { clamp } from "lodash-es";
import type { Flow } from "./flow";
import { absolute, parse, sub } from "./rational";
import { firstGate, valueAt, witness } from "./sequence";
import type { SessionState } from "./state";
import { fill, number, styleOf } from "./text";
import type { Labels } from "./types";
import type { StepDirection } from "../engine/types";
import { createTuningLocks } from "./tuning-locks";

/**
 * Actions of the turn-by-turn steps. Settle: turn the peg to hear one more
 * pitch, put the gate after a heard turn, and listen; a wrong gate is broken
 * by a concrete pair of later turns, a right one is confirmed by the general
 * reason (never by the finitely many turns heard). Digits: strike a
 * candidate digit, then lock the largest one still below the note.
 */
export function createTuning(labels: Labels, state: SessionState, flow: Flow) {
  const { idle, toast, spend, synchronize, mistake, finish, good } = flow;
  const {
    turnMax,
    notHeard,
    gateFirst,
    gateWrong,
    gateLate,
    neverWrong,
    floatLow,
    floatHigh,
    lockNone,
    lockHigh,
    lockLow,
    lockRight,
    digitsDone,
  } = labels;
  const settleStep = () => {
    const step = flow.step();
    return step.kind === "settle" ? step : null;
  };
  const digitsStep = () => {
    const step = flow.step();
    return step.kind === "digits" ? step : null;
  };

  const turn = () => {
    const currentSettleStep = settleStep();
    if (!currentSettleStep || !idle()) return;
    if (state.shown >= currentSettleStep.turns) return toast(turnMax, "info");
    state.shown += 1;
    state.witness = null;
    spend();
    synchronize();
  };

  const gate = (gateTurn: number) => {
    const currentSettleStep = settleStep();
    if (!currentSettleStep || !idle()) return;
    if (gateTurn >= state.shown) return toast(notHeard, "info");
    Object.assign(state, { gate: gateTurn, witness: null });
    synchronize();
  };

  const moveGate = (direction: StepDirection) =>
    gate(clamp((state.gate ?? state.shown - 1) + direction, 0, Math.max(0, state.shown - 1)));

  const listen = () => {
    const currentSettleStep = settleStep();
    if (!currentSettleStep || !idle()) return;
    if (state.gate === null) return toast(gateFirst, "info");
    const { gate } = state;
    const epsilon = parse(currentSettleStep.epsilon);
    const witnessPair = witness(currentSettleStep.sequence, epsilon, gate);
    if (witnessPair) {
      state.witness = witnessPair;
      const [first, second] = [
        valueAt(currentSettleStep.sequence, witnessPair[0]),
        valueAt(currentSettleStep.sequence, witnessPair[1]),
      ];
      return mistake(
        fill(gateWrong, {
          m: witnessPair[0],
          n: witnessPair[1],
          a: number(labels, first, styleOf(currentSettleStep)),
          b: number(labels, second, styleOf(currentSettleStep)),
          d: number(labels, absolute(sub(first, second)), styleOf(currentSettleStep)),
          eps: number(labels, epsilon),
          l: gate,
        }),
        gate
      );
    }
    const min = firstGate(currentSettleStep.sequence, epsilon) ?? gate;
    const late = gate > min ? ` ${fill(gateLate, { min })}` : "";
    void finish(`${fill(currentSettleStep.why, { l: gate, eps: number(labels, epsilon), a: gate + 1 })}${late}`, gate);
  };

  const never = () => {
    const currentSettleStep = settleStep();
    if (!currentSettleStep || !idle()) return;
    const epsilon = parse(currentSettleStep.epsilon);
    const min = firstGate(currentSettleStep.sequence, epsilon);
    if (min === null) return void finish(fill(currentSettleStep.why, { eps: number(labels, epsilon) }), null);
    mistake(fill(neverWrong, { min, eps: number(labels, epsilon) }), null);
  };
  const { strike, lock } = createTuningLocks({
    digitsStep,
    state,
    idle,
    spend,
    good,
    floatLow,
    floatHigh,
    toast,
    lockNone,
    labels,
    mistake,
    lockHigh,
    lockLow,
    lockRight,
    finish,
    digitsDone,
  });

  return { turn, gate, moveGate, listen, never, strike, lock };
}

export type Tuning = ReturnType<typeof createTuning>;
