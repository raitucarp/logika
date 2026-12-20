import { last } from "lodash-es";
import type { Flow } from "./flow";
import { multiply } from "./rational";
import { below, candidate, rightDigit, tenth } from "./rules";
import type { SessionState } from "./state";
import { fill, number } from "./text";
import type { Labels } from "./types";
import type { DigitsStep } from "./types";

export interface TuningLocksContext {
  digitsStep: () => DigitsStep | null;
  state: SessionState;
  idle: Flow["idle"];
  spend: Flow["spend"];
  good: Flow["good"];
  floatLow: Labels["floatLow"];
  floatHigh: Labels["floatHigh"];
  toast: Flow["toast"];
  lockNone: Labels["lockNone"];
  labels: Labels;
  mistake: Flow["mistake"];
  lockHigh: Labels["lockHigh"];
  lockLow: Labels["lockLow"];
  lockRight: Labels["lockRight"];
  finish: Flow["finish"];
  digitsDone: Labels["digitsDone"];
}

export const createTuningLocks = ({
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
}: TuningLocksContext) => {
  const strike = (digit: number) => {
    const currentDigitsStep = digitsStep();
    const length = state.locked.length;
    if (!currentDigitsStep || !idle() || length > currentDigitsStep.count) return;
    const isLow = below(candidate(last(state.locked) ?? state.locked[0], digit, length), currentDigitsStep.radicand);
    Object.assign(state, { candidateDigit: digit, strikes: [...state.strikes, { digit, isLow }] });
    spend();
    good(length, null, isLow ? floatLow : floatHigh);
  };

  const lock = () => {
    const currentDigitsStep = digitsStep();
    const length = state.locked.length;
    if (!currentDigitsStep || !idle() || length > currentDigitsStep.count) return;
    if (state.candidateDigit === null) return toast(lockNone, "info");
    const rational = last(state.locked) ?? state.locked[0];
    const { candidateDigit } = state;
    const currentRational = candidate(rational, candidateDigit, length);
    const variables = (otherRational: typeof currentRational) => ({
      c: number(labels, otherRational, "dec"),
      sq: number(labels, multiply(otherRational, otherRational), "dec"),
      r: currentDigitsStep.radicand,
      d: candidateDigit,
      k: length,
    });
    if (!below(currentRational, currentDigitsStep.radicand))
      return mistake(fill(lockHigh, variables(currentRational)), length);
    if (candidateDigit !== rightDigit(rational, length, currentDigitsStep.radicand))
      return mistake(
        fill(lockLow, { ...variables(candidate(rational, candidateDigit + 1, length)), d: candidateDigit + 1 }),
        length
      );
    Object.assign(state, { locked: [...state.locked, currentRational], strikes: [], candidateDigit: null });
    const text = fill(lockRight, {
      d: candidateDigit,
      x: number(labels, currentRational, "dec"),
      k: length,
      band: number(labels, tenth(length)),
    });
    if (length < currentDigitsStep.count) return good(length, text);
    void finish(
      `${text} ${fill(digitsDone, { x: number(labels, currentRational, "dec"), r: currentDigitsStep.radicand })}`,
      length
    );
  };

  return { strike, lock };
};
