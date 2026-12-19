import { includes } from "lodash-es";
import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Controller } from "./controller";
import type { Flow } from "./flow";
import type { SessionState, Target } from "./state";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: () => unknown) => () => {
  action();
  return true;
};

/**
 * Maps pointer and keyboard input to the controller and the flow. Keys:
 * 1–9 use a tool station, a lowercase peg letter toggles it in A, an
 * uppercase spool letter loads it, Enter delivers, Backspace undoes.
 */
export function createInput(stage: IsoStage, state: SessionState, controller: Controller, flow: Flow) {
  const { info, useTool, deliver, undo, toggle, load } = flow;
  const { hoverAt, tap } = controller;
  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const data = stage.pick(clientX, clientY)?.userData;
    return data ? { peg: data.peg, tool: data.tool, spool: data.spool, thread: data.thread, action: data.action, card: data.card } : null;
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

  const onKey = (key: string) => {
    if (state.isDone) return false;
    const order = info();
    return match(key)
      .when((pressedKey) => /^[1-9]$/.test(pressedKey), (pressedKey) => handled(() => useTool(Number(pressedKey) - 1))())
      .with("Enter", handled(() => void deliver()))
      .with("Backspace", handled(() => undo()))
      .when((pressedKey) => includes(order.pegs, pressedKey), (pressedKey) => handled(() => toggle(pressedKey))())
      .when((pressedKey) => includes(order.rack, pressedKey), (pressedKey) => handled(() => load(pressedKey))())
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
