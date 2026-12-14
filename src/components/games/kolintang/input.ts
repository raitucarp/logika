import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Actions } from "./actions";
import { sameTarget, type SessionState, type Target } from "./state";
import type { Spec } from "./types";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (fn: () => unknown) => () => {
  fn();
  return true;
};

/**
 * Maps pointer and keyboard input to the actions. Keys: 1–4 strike the
 * plaques from the top; while flipping, a digit flips the beat with that
 * number (0–9) and Enter or Space declares the counter-card done.
 */
export function createInput(stage: IsoStage, spec: Spec, state: SessionState, actions: Actions, onHover: () => void) {
  const flipping = () => spec.steps[state.step]?.kind === "balik";

  const targetAt = (p: StagePointer): Target | null => {
    const hit = stage.pick(p.clientX, p.clientY);
    // A hidden plaque (fewer answers than plaques) is not a target.
    if (!hit || !hit.visible) return null;
    return { plaque: hit.userData.plaque, beat: hit.userData.beat };
  };

  const tap = (t: Target | null) =>
    match(t ?? {})
      .when((x) => typeof x.plaque === "number", (x) => actions.choose(x.plaque ?? 0))
      .when((x) => typeof x.beat === "number", (x) => actions.flip(x.beat ?? 0))
      .otherwise(() => undefined);

  const onPointer = (p: StagePointer) => {
    if (state.done) return;
    const t = targetAt(p);
    match(p.kind)
      .with("move", () => {
        if (sameTarget(t, state.hover) || (!t && !state.hover)) return;
        state.hover = t;
        onHover();
      })
      .with("down", () => tap(t))
      .with("up", () => undefined)
      .exhaustive();
  };

  const onKey = (key: string) => {
    if (state.done) return false;
    const digit = /^[0-9]$/.test(key) ? Number(key) : null;
    return match({ key, digit, flip: flipping() })
      .when((x) => x.flip && x.digit !== null, (x) => handled(() => actions.flip((x.digit ?? 0) - state.book.start))())
      .when((x) => x.flip && (x.key === "Enter" || x.key === " "), handled(() => actions.done()))
      .when((x) => !x.flip && x.digit !== null && x.digit >= 1 && x.digit <= 4, (x) => handled(() => actions.choose((x.digit ?? 1) - 1))())
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
