import { match, P } from "ts-pattern";
import type { IsometricStage, StagePointer } from "../engine";
import type { Flow } from "./flow";
import { sameTarget, type SessionState, type Target } from "./state";
import { constant } from "lodash-es";
import type { GuardedAction } from "../engine/types";

interface WhenOptionAndWithOptionInput {
  option: number;
}

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: GuardedAction) => () => {
  action();
  return true;
};

const isPlankDigit = (pressedKey: string) => /^[1-9]$/.test(pressedKey);

/**
 * Maps pointer and keyboard input to the flow. During a volley any tap (or
 * Space or Enter) fires the cannon whose beat it is, except a tap on the
 * tempo plank. Between volleys the planks are pressed: Mulai, the tempo,
 * or an answer (keys 1–3). T switches the tempo at any time.
 */
export function createInput(stage: IsometricStage, state: SessionState, flow: Flow, onHover: VoidFunction) {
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
    const whenStart = () => begin();
    const whenOptionAndWithOption = ({ option }: WhenOptionAndWithOptionInput) => choose(option);
    match(target ?? {})
      .with({ button: "start" }, whenStart)
      .with({ button: "option", option: P.number }, whenOptionAndWithOption)
      .otherwise(constant(undefined));
  };

  const onPointer = (pointer: StagePointer) => {
    if (state.phase === "selesai") return;
    const target = targetAt(pointer);
    const whenMove = () => {
      const plank = target?.button ? target : null;
      if (sameTarget(plank, state.hover) || (!plank && !state.hover)) return;
      state.hover = plank;
      onHover();
    };
    const whenDown = () => press(target);
    match(pointer.kind).with("move", whenMove).with("down", whenDown).with("up", constant(undefined)).exhaustive();
  };

  const onKey = (key: string) => {
    if (state.phase === "selesai") return false;
    const fireOrBegin = () => (playing() ? shot() : begin());
    const switchTempo = () => toggleSlow();
    const whenPlankDigit = (pressedKey: string) => {
      const choosePlank = () => choose(Number(pressedKey) - 1);
      return handled(choosePlank)();
    };
    return match(key)
      .with(" ", "Enter", handled(fireOrBegin))
      .with("t", "T", handled(switchTempo))
      .when(isPlankDigit, whenPlankDigit)
      .otherwise(constant(false));
  };

  return { onPointer, onKey };
}
