import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Actions } from "./actions";
import { sameTarget, type SessionState, type Target } from "./state";
import type { Spec } from "./types";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: () => unknown) => () => {
  action();
  return true;
};

/**
 * Maps pointer and keyboard input to the actions. Keys: 1–4 strike the
 * plaques from the top; while flipping, a digit flips the beat with that
 * number (0–9) and Enter or Space declares the counter-card done.
 */
export function createInput(stage: IsoStage, spec: Spec, state: SessionState, actions: Actions, onHover: () => void) {
  const { choose, flip, done } = actions;
  const flipping = () => spec.steps[state.step]?.kind === "balik";

  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const hit = stage.pick(clientX, clientY);
    // A hidden plaque (fewer answers than plaques) is not a target.
    if (!hit || !hit.visible) return null;
    return { plaque: hit.userData.plaque, beat: hit.userData.beat };
  };

  const tap = (target: Target | null) =>
    match(target ?? {})
      .when(({ plaque }) => typeof plaque === "number", ({ plaque }) => choose(plaque ?? 0))
      .when(({ beat }) => typeof beat === "number", ({ beat }) => flip(beat ?? 0))
      .otherwise(() => undefined);

  const onPointer = (pointer: StagePointer) => {
    if (state.isDone) return;
    const target = targetAt(pointer);
    match(pointer.kind)
      .with("move", () => {
        if (sameTarget(target, state.hover) || (!target && !state.hover)) return;
        state.hover = target;
        onHover();
      })
      .with("down", () => tap(target))
      .with("up", () => undefined)
      .exhaustive();
  };

  const onKey = (key: string) => {
    if (state.isDone) return false;
    const digit = /^[0-9]$/.test(key) ? Number(key) : null;
    return match({ key, digit, shouldFlip: flipping() })
      .when(({ shouldFlip, digit }) => shouldFlip && digit !== null, ({ digit }) => handled(() => flip((digit ?? 0) - state.book.start))())
      .when(({ shouldFlip, key }) => shouldFlip && (key === "Enter" || key === " "), handled(() => done()))
      .when(({ shouldFlip, digit }) => !shouldFlip && digit !== null && digit >= 1 && digit <= 4, ({ digit }) => handled(() => choose((digit ?? 1) - 1))())
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
