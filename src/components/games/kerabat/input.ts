import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Controller } from "./controller";
import type { SessionState, Target } from "./state";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: () => unknown) => () => {
  action();
  return true;
};

/** Maps pointer and keyboard input to controller intents. */
export function createInput(stage: IsoStage, state: SessionState, controller: Controller) {
  const { hoverAt, tap, pickGate, deselect, pickPlot } = controller;
  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const data = stage.pick(clientX, clientY)?.userData;
    return data ? { fig: data.fig, plot: data.plot, line: data.line, rope: data.rope, declare: data.declare, action: data.action } : null;
  };

  const onPointer = (pointer: StagePointer) => {
    if (state.isDone) return;
    const target = targetAt(pointer);
    match(pointer.kind)
      .with("move", () => hoverAt(target))
      .with("down", () => tap(target))
      .with("up", () => undefined)
      .exhaustive();
  };

  /** Space takes the next villager at the gate, digits pick a plot (or a roof count), Enter calls the elder. */
  const onKey = (key: string) => {
    if (state.isDone) return false;
    return match(key)
      .with(" ", handled(() => pickGate()))
      .with("Enter", handled(() => tap({ action: "check" })))
      .with("Escape", handled(() => deselect()))
      .when(
        (pressedKey) => /^[1-9]$/.test(pressedKey),
        handled(() => pickPlot(Number(key)))
      )
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
