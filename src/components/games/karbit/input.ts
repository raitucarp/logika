import { match, P } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Flow } from "./flow";
import { sameTarget, type SessionState, type Target } from "./state";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: () => unknown) => () => {
  action();
  return true;
};

/**
 * Maps pointer and keyboard input to the flow. During a volley any tap (or
 * Space or Enter) fires the cannon whose beat it is, except a tap on the
 * tempo plank. Between volleys the planks are pressed: Mulai, the tempo,
 * or an answer (keys 1–3). T switches the tempo at any time.
 */
export function createInput(stage: IsoStage, state: SessionState, flow: Flow, onHover: () => void) {
  const { toggleSlow, playing, shot, begin, choose } = flow;
  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const hit = stage.pick(clientX, clientY);
    // Hidden planks keep their hit boxes; a hidden plank is not a target.
    if (!hit || !hit.visible) return null;
    return { button: hit.userData.button, option: hit.userData.option, cannon: hit.userData.cannon };
  };

  const press = (target: Target | null) => {
    if (target?.button === "tempo") return toggleSlow();
    if (playing()) return shot();
    match(target ?? {})
      .with({ button: "start" }, () => begin())
      .with({ button: "option", option: P.number }, ({ option }) => choose(option))
      .otherwise(() => undefined);
  };

  const onPointer = (pointer: StagePointer) => {
    if (state.phase === "selesai") return;
    const target = targetAt(pointer);
    match(pointer.kind)
      .with("move", () => {
        const plank = target?.button ? target : null;
        if (sameTarget(plank, state.hover) || (!plank && !state.hover)) return;
        state.hover = plank;
        onHover();
      })
      .with("down", () => press(target))
      .with("up", () => undefined)
      .exhaustive();
  };

  const onKey = (key: string) => {
    if (state.phase === "selesai") return false;
    return match(key)
      .with(" ", "Enter", handled(() => (playing() ? shot() : begin())))
      .with("t", "T", handled(() => toggleSlow()))
      .when((pressedKey) => /^[1-9]$/.test(pressedKey), (pressedKey) => handled(() => choose(Number(pressedKey) - 1))())
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
