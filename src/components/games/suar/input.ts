import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Controller } from "./controller";
import type { Edit } from "./edit";
import type { Flow } from "./flow";
import { current, type Target } from "./state";
import { dialValues } from "./text";
import type { Watch } from "./watch";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: () => unknown) => {
  action();
  return true;
};

/**
 * Maps pointer and keyboard input to the controller. Keys: Enter closes
 * the book; 1–9 light the lamp with the desk's n-th value, 0 or G keeps
 * it dark; Tab and the arrow keys choose another waiting boat.
 */
export function createInput(stage: IsoStage, flow: Flow, controller: Controller, edit: Edit, watch: Watch) {
  const { answer, cycle } = watch;
  const { hoverAt, tap } = controller;
  const { state, spec } = flow;
  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const userData = stage.pick(clientX, clientY)?.userData;
    return userData ? { cell: userData.cell, row: userData.row, col: userData.col, button: userData.button, boat: userData.boat } : null;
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

  const onKey = (key: string): boolean => {
    if (state.isDone) return false;
    const values = dialValues(spec, !!current(state)?.spec.reverse);
    const value = /^[1-9]$/.test(key) ? values[Number(key) - 1] : undefined;
    return match(state.phase)
      .with("edit", () => (key === "Enter" ? handled(edit.close) : false))
      .with("watch", () =>
        match(key.toLowerCase())
          .when(() => value !== undefined, () => handled(() => answer(value ?? null)))
          .with("0", "g", () => handled(() => answer(null)))
          .with("tab", "arrowright", "arrowdown", () => handled(() => cycle(1)))
          .with("arrowleft", "arrowup", () => handled(() => cycle(-1)))
          .otherwise(() => false)
      )
      .exhaustive();
  };

  return { onPointer, onKey };
}
