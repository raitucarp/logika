import { match } from "ts-pattern";
import type { IsometricStage, StagePointer } from "../engine";
import type { Controller } from "./controller";
import type { Edit } from "./edit";
import type { Flow } from "./flow";
import { current, type Target } from "./state";
import { dialValues } from "./text";
import type { Watch } from "./watch";
import { constant } from "lodash-es";
import type { GuardedAction } from "../engine/types";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: GuardedAction) => {
  action();
  return true;
};

/**
 * Maps pointer and keyboard input to the controller. Keys: Enter closes
 * the book; 1–9 light the lamp with the desk's n-th value, 0 or G keeps
 * it dark; Tab and the arrow keys choose another waiting boat.
 */
export function createInput(stage: IsometricStage, flow: Flow, controller: Controller, edit: Edit, watch: Watch) {
  const { answer, cycle } = watch;
  const { hoverAt, tap } = controller;
  const { state, specification } = flow;
  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const userData = stage.pick(clientX, clientY)?.userData;
    return userData
      ? {
          cell: userData.cell,
          row: userData.row,
          column: userData.column,
          button: userData.button,
          boat: userData.boat,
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

  const onKey = (key: string): boolean => {
    if (state.isDone) return false;
    const values = dialValues(specification, !!current(state)?.specification.reverse);
    const value = /^[1-9]$/.test(key) ? values[Number(key) - 1] : undefined;
    const whenEdit = () => (key === "Enter" ? handled(edit.close) : false);
    const whenWatch = () => {
      const whenHasValue = () => {
        const answerWithValue = () => answer(value ?? null);
        return handled(answerWithValue);
      };
      const whenDarkKey = () => {
        const keepLampDark = () => answer(null);
        return handled(keepLampDark);
      };
      const whenTabOrArrowrightOrArrowdown = () => {
        const chooseNextBoat = () => cycle(1);
        return handled(chooseNextBoat);
      };
      const whenArrowleftOrArrowup = () => {
        const choosePreviousBoat = () => cycle(-1);
        return handled(choosePreviousBoat);
      };
      return match(key.toLowerCase())
        .when(constant(value !== undefined), whenHasValue)
        .with("0", "g", whenDarkKey)
        .with("tab", "arrowright", "arrowdown", whenTabOrArrowrightOrArrowdown)
        .with("arrowleft", "arrowup", whenArrowleftOrArrowup)
        .otherwise(constant(false));
    };
    return match(state.phase).with("edit", whenEdit).with("watch", whenWatch).exhaustive();
  };

  return { onPointer, onKey };
}
