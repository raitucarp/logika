import { match, P } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Flow } from "./flow";
import { sameTarget, type SessionState, type Target } from "./state";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (fn: () => unknown) => () => {
  fn();
  return true;
};

/**
 * Maps pointer and keyboard input to the flow. During a volley any tap (or
 * Space or Enter) fires the cannon whose beat it is, except a tap on the
 * tempo plank. Between volleys the planks are pressed: Mulai, the tempo,
 * or an answer (keys 1–3). T switches the tempo at any time.
 */
export function createInput(stage: IsoStage, state: SessionState, flow: Flow, onHover: () => void) {
  const targetAt = (p: StagePointer): Target | null => {
    const hit = stage.pick(p.clientX, p.clientY);
    // Hidden planks keep their hit boxes; a hidden plank is not a target.
    if (!hit || !hit.visible) return null;
    return { button: hit.userData.button, option: hit.userData.option, cannon: hit.userData.cannon };
  };

  const press = (t: Target | null) => {
    if (t?.button === "tempo") return flow.toggleSlow();
    if (flow.playing()) return flow.shot();
    match(t ?? {})
      .with({ button: "start" }, () => flow.begin())
      .with({ button: "option", option: P.number }, (x) => flow.choose(x.option))
      .otherwise(() => undefined);
  };

  const onPointer = (p: StagePointer) => {
    if (state.phase === "selesai") return;
    const t = targetAt(p);
    match(p.kind)
      .with("move", () => {
        const plank = t?.button ? t : null;
        if (sameTarget(plank, state.hover) || (!plank && !state.hover)) return;
        state.hover = plank;
        onHover();
      })
      .with("down", () => press(t))
      .with("up", () => undefined)
      .exhaustive();
  };

  const onKey = (key: string) => {
    if (state.phase === "selesai") return false;
    return match(key)
      .with(" ", "Enter", handled(() => (flow.playing() ? flow.shot() : flow.begin())))
      .with("t", "T", handled(() => flow.toggleSlow()))
      .when((k) => /^[1-9]$/.test(k), (k) => handled(() => flow.choose(Number(k) - 1))())
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
