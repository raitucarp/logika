import { match } from "ts-pattern";
import type { IsometricStage, StagePointer } from "../engine";
import type { Actions } from "./actions";
import { sameTarget, type SessionState, type Target } from "./state";
import type { Specification } from "./types";
import { constant } from "lodash-es";
import type { GuardedAction } from "../engine/types";

interface CheckFlipAndDigitInput {
  shouldFlip: boolean;
  digit: number | null;
}

interface WhenFlipAndDigitInput {
  digit: number | null;
}

interface IsDeclareKeyInput {
  shouldFlip: boolean;
  key: string;
}

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: GuardedAction) => () => {
  action();
  return true;
};

const checkFlipAndDigit = ({ shouldFlip, digit }: CheckFlipAndDigitInput) => shouldFlip && digit !== null;
const isDeclareKey = ({ shouldFlip, key }: IsDeclareKeyInput) => shouldFlip && (key === "Enter" || key === " ");
const isPlaqueKey = ({ shouldFlip, digit }: CheckFlipAndDigitInput) =>
  !shouldFlip && digit !== null && digit >= 1 && digit <= 4;

/**
 * Maps pointer and keyboard input to the actions. Keys: 1–4 strike the
 * plaques from the top; while flipping, a digit flips the beat with that
 * number (0–9) and Enter or Space declares the counter-card done.
 */
export function createInput(
  stage: IsometricStage,
  specification: Specification,
  state: SessionState,
  actions: Actions,
  onHover: VoidFunction
) {
  const { choose, flip, done } = actions;
  const flipping = () => specification.steps[state.step]?.kind === "balik";

  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const hit = stage.pick(clientX, clientY);
    // A hidden plaque (fewer answers than plaques) is not a target.
    if (!hit || !hit.visible) return null;
    return { plaque: hit.userData.plaque, beat: hit.userData.beat };
  };

  const tap = (target: Target | null) => {
    const isPlaqueTarget = ({ plaque }: Target) => typeof plaque === "number";
    const whenPlaqueTapped = ({ plaque }: Target) => choose(plaque ?? 0);
    const isBeatTarget = ({ beat }: Target) => typeof beat === "number";
    const whenBeatTapped = ({ beat }: Target) => flip(beat ?? 0);
    return match(target ?? {})
      .when(isPlaqueTarget, whenPlaqueTapped)
      .when(isBeatTarget, whenBeatTapped)
      .otherwise(constant(undefined));
  };

  const onPointer = (pointer: StagePointer) => {
    if (state.isDone) return;
    const target = targetAt(pointer);
    const whenMove = () => {
      if (sameTarget(target, state.hover) || (!target && !state.hover)) return;
      state.hover = target;
      onHover();
    };
    const whenDown = () => tap(target);
    match(pointer.kind).with("move", whenMove).with("down", whenDown).with("up", constant(undefined)).exhaustive();
  };

  const onKey = (key: string) => {
    if (state.isDone) return false;
    const digit = /^[0-9]$/.test(key) ? Number(key) : null;
    const whenFlipAndDigit = ({ digit }: WhenFlipAndDigitInput) => {
      const flipKeyedBeat = () => flip((digit ?? 0) - state.book.start);
      return handled(flipKeyedBeat)();
    };
    const declareFlipCount = () => done();
    const whenPlaqueKey = ({ digit }: WhenFlipAndDigitInput) => {
      const chooseKeyedPlaque = () => choose((digit ?? 1) - 1);
      return handled(chooseKeyedPlaque)();
    };
    return match({ key, digit, shouldFlip: flipping() })
      .when(checkFlipAndDigit, whenFlipAndDigit)
      .when(isDeclareKey, handled(declareFlipCount))
      .when(isPlaqueKey, whenPlaqueKey)
      .otherwise(constant(false));
  };

  return { onPointer, onKey };
}
