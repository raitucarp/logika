import { constant, includes } from "lodash-es";
import { match } from "ts-pattern";
import type { IsometricStage, StagePointer } from "../engine";
import type { Controller } from "./controller";
import type { Flow } from "./flow";
import type { SessionState, Target } from "./state";
import type { GuardedAction } from "../engine/types";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: GuardedAction) => () => {
  action();
  return true;
};

const isDigitKey = (pressedKey: string) => /^[1-9]$/.test(pressedKey);

/**
 * Maps pointer and keyboard input to the controller and the flow. Keys:
 * 1–9 use a tool station, a lowercase peg letter toggles it in A, an
 * uppercase spool letter loads it, Enter delivers, Backspace undoes.
 */
export function createInput(stage: IsometricStage, state: SessionState, controller: Controller, flow: Flow) {
  const { information, chooseTool, deliver, undo, toggle, load } = flow;
  const { hoverAt, tap } = controller;
  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const data = stage.pick(clientX, clientY)?.userData;
    return data
      ? { peg: data.peg, tool: data.tool, spool: data.spool, thread: data.thread, action: data.action, card: data.card }
      : null;
  };

  const onPointer = (pointer: StagePointer) => {
    if (state.isDone) return;
    const target = targetAt(pointer);
    const whenMove = () => hoverAt(target);
    const whenDown = () => tap(target);
    match(pointer.kind).with("move", whenMove).with("down", whenDown).with("up", constant(undefined)).exhaustive();
  };

  const onKey = (key: string) => {
    if (state.isDone) return false;
    const order = information();
    const whenDigitKey = (pressedKey: string) => {
      const pickToolOfKey = () => chooseTool(Number(pressedKey) - 1);
      return handled(pickToolOfKey)();
    };
    const deliverOrder = () => void deliver();
    const undoLastTool = () => undo();
    const isInPegs = (pressedKey: string) => includes(order.pegs, pressedKey);
    const whenInPegs = (pressedKey: string) => {
      const togglePegOfKey = () => toggle(pressedKey);
      return handled(togglePegOfKey)();
    };
    const isInRack = (pressedKey: string) => includes(order.rack, pressedKey);
    const whenInRack = (pressedKey: string) => {
      const loadSpoolOfKey = () => load(pressedKey);
      return handled(loadSpoolOfKey)();
    };
    return match(key)
      .when(isDigitKey, whenDigitKey)
      .with("Enter", handled(deliverOrder))
      .with("Backspace", handled(undoLastTool))
      .when(isInPegs, whenInPegs)
      .when(isInRack, whenInRack)
      .otherwise(constant(false));
  };

  return { onPointer, onKey };
}
