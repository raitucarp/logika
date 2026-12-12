import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Flow } from "./flow";
import { sameTarget, type SessionState, type Target } from "./state";

/** Maps pointer and keyboard input to the phase in play, with hover rings and hover notes. */
export function createInput(stage: IsoStage, state: SessionState, flow: Flow) {
  const targetAt = (p: StagePointer): Target | null => {
    const d = stage.pick(p.clientX, p.clientY)?.userData;
    return d
      ? { knot: d.knot, seed: d.seed, ghost: d.ghost, twig: d.twig, soil: d.soil, button: d.button, kid: d.kid, reveal: d.reveal }
      : null;
  };

  const hoverAt = (t: Target | null) => {
    if (sameTarget(t, state.hover) || (!t && !state.hover)) return;
    state.hover = t;
    flow.phase()?.sync();
    flow.ringFor(t);
    const note = t && !state.busy && !state.done ? flow.phase()?.note(t) : null;
    if (note) flow.toast(note, "info");
  };

  const onPointer = (p: StagePointer) => {
    if (state.done) return;
    const t = targetAt(p);
    match(p.kind)
      .with("move", () => hoverAt(t))
      .with("down", () => flow.phase()?.tap(t))
      .with("up", () => undefined)
      .exhaustive();
  };

  const onKey = (key: string) => (state.done ? false : (flow.phase()?.key(key) ?? false));

  return { onPointer, onKey };
}
