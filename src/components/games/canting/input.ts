import { clamp, constant } from "lodash-es";
import { match } from "ts-pattern";
import type { IsometricStage, StagePointer } from "../engine";
import type { Controller } from "./controller";
import { clothOf, sameTarget, type SessionState, type Target } from "./state";
import type { Specification } from "./types";
import type { GuardedAction } from "../engine/types";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: GuardedAction) => () => {
  action();
  return true;
};

const isOptionDigit = (pressedKey: string) => /^[1-9]$/.test(pressedKey);

type ToastFunction = (text: string) => void;

/**
 * Maps pointer and keyboard input to the controller. Keys: arrows move the
 * canting over the cloth, Space dots (or picks the column or row), Enter
 * presses the papan's main button, 1–9 answer a question.
 */
export function createInput(
  stage: IsometricStage,
  specification: Specification,
  state: SessionState,
  controller: Controller,
  hovered: VoidFunction,
  toast: ToastFunction
) {
  const { tap, main } = controller;
  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const userData = stage.pick(clientX, clientY)?.userData;
    return userData?.kind
      ? { kind: userData.kind, column: userData.column, row: userData.row, index: userData.index, id: userData.id }
      : null;
  };

  const hoverAt = (target: Target | null) => {
    if (sameTarget(target, state.hover) || (!target && !state.hover)) return;
    state.hover = target;
    hovered();
    const note = target && !state.isBusy && !state.isDone ? controller.note(target) : null;
    if (note) toast(note);
  };

  const onPointer = (pointer: StagePointer) => {
    if (state.isDone) return;
    const target = targetAt(pointer);
    const whenMove = () => hoverAt(target);
    const whenDown = () => {
      hoverAt(target);
      tap(target);
    };
    match(pointer.kind).with("move", whenMove).with("down", whenDown).with("up", constant(undefined)).exhaustive();
  };

  /** Moves the keyboard cursor and hovers the cell under it. */
  const move = (columnStep: number, rowStep: number) => {
    const cloth = clothOf(specification, state.step);
    if (!cloth.columns.length) return;
    const column = clamp(state.cursor.column + columnStep, 0, cloth.columns.length - 1);
    const row = clamp(state.cursor.row + rowStep, 0, cloth.rows.length - 1);
    state.cursor = { column, row };
    hoverAt({ kind: "cell", column: cloth.columns[column], row: cloth.rows[row] });
  };

  const atCursor = (): Target => {
    const cloth = clothOf(specification, state.step);
    return { kind: "cell", column: cloth.columns[state.cursor.column], row: cloth.rows[state.cursor.row] };
  };

  const onKey = (key: string) => {
    if (state.isDone) return false;
    const moveCursorLeft = () => move(-1, 0);
    const moveCursorRight = () => move(1, 0);
    const moveCursorUp = () => move(0, 1);
    const moveCursorDown = () => move(0, -1);
    const tapAtCursor = () => tap(atCursor());
    const pressMainButton = () => main();
    const whenOptionDigit = (pressedKey: string) => {
      const tapOption = () => tap({ kind: "button", id: `opt${Number(pressedKey) - 1}` });
      return handled(tapOption)();
    };
    return match(key)
      .with("ArrowLeft", handled(moveCursorLeft))
      .with("ArrowRight", handled(moveCursorRight))
      .with("ArrowUp", handled(moveCursorUp))
      .with("ArrowDown", handled(moveCursorDown))
      .with(" ", handled(tapAtCursor))
      .with("Enter", handled(pressMainButton))
      .when(isOptionDigit, whenOptionDigit)
      .otherwise(constant(false));
  };

  return { onPointer, onKey };
}
