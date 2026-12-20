import { match } from "ts-pattern";
import type { IsometricStage, StagePointer } from "../engine";
import type { Controller } from "./controller";
import type { SessionState, Target } from "./session-types";
import { constant } from "lodash-es";
import type { GuardedAction } from "../engine/types";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: GuardedAction) => () => {
  action();
  return true;
};

const isPlotDigit = (pressedKey: string) => /^[1-9]$/.test(pressedKey);

/** Maps pointer and keyboard input to controller intents. */
export function createInput(stage: IsometricStage, state: SessionState, controller: Controller) {
  const { hoverAt, tap, pickGate, deselect, pickPlot } = controller;
  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const data = stage.pick(clientX, clientY)?.userData;
    return data
      ? {
          figure: data.figure,
          plot: data.plot,
          line: data.line,
          rope: data.rope,
          declare: data.declare,
          action: data.action,
        }
      : null;
  };

  const onPointer = (pointer: StagePointer) => {
    if (state.isDone) return;
    const target = targetAt(pointer);
    const whenMove = () => hoverAt(target);
    const whenDown = () => tap(target);
    match(pointer.kind).with("move", whenMove).with("down", whenDown).with("up", constant(undefined)).exhaustive();
  };

  /** Space takes the next villager at the gate, digits pick a plot (or a roof count), Enter calls the elder. */
  const onKey = (key: string) => {
    if (state.isDone) return false;
    const takeNextVillager = () => pickGate();
    const callElder = () => tap({ action: "check" });
    const clearSelection = () => deselect();
    const pickDigitPlot = () => pickPlot(Number(key));
    return match(key)
      .with(" ", handled(takeNextVillager))
      .with("Enter", handled(callElder))
      .with("Escape", handled(clearSelection))
      .when(isPlotDigit, handled(pickDigitPlot))
      .otherwise(constant(false));
  };

  return { onPointer, onKey };
}
