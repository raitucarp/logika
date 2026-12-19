import { clamp } from "lodash-es";
import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Controller } from "./controller";
import { clothOf, sameTarget, type SessionState, type Target } from "./state";
import type { Spec } from "./types";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: () => unknown) => () => {
  action();
  return true;
};

/**
 * Maps pointer and keyboard input to the controller. Keys: arrows move the
 * canting over the cloth, Space dots (or picks the column or row), Enter
 * presses the papan's main button, 1–9 answer a question.
 */
export function createInput(stage: IsoStage, spec: Spec, state: SessionState, controller: Controller, hovered: () => void, toast: (text: string) => void) {
  const { tap, main } = controller;
  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const userData = stage.pick(clientX, clientY)?.userData;
    return userData?.kind ? { kind: userData.kind, col: userData.col, row: userData.row, index: userData.index, id: userData.id } : null;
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
    match(pointer.kind)
      .with("move", () => hoverAt(target))
      .with("down", () => {
        hoverAt(target);
        tap(target);
      })
      .with("up", () => undefined)
      .exhaustive();
  };

  /** Moves the keyboard cursor and hovers the cell under it. */
  const move = (dc: number, dr: number) => {
    const cloth = clothOf(spec, state.step);
    if (!cloth.cols.length) return;
    const c = clamp(state.cursor.c + dc, 0, cloth.cols.length - 1);
    const r = clamp(state.cursor.r + dr, 0, cloth.rows.length - 1);
    state.cursor = { c, r };
    hoverAt({ kind: "cell", col: cloth.cols[c], row: cloth.rows[r] });
  };

  const atCursor = (): Target => {
    const cloth = clothOf(spec, state.step);
    return { kind: "cell", col: cloth.cols[state.cursor.c], row: cloth.rows[state.cursor.r] };
  };

  const onKey = (key: string) => {
    if (state.isDone) return false;
    return match(key)
      .with("ArrowLeft", handled(() => move(-1, 0)))
      .with("ArrowRight", handled(() => move(1, 0)))
      .with("ArrowUp", handled(() => move(0, 1)))
      .with("ArrowDown", handled(() => move(0, -1)))
      .with(" ", handled(() => tap(atCursor())))
      .with("Enter", handled(() => main()))
      .when((pressedKey) => /^[1-9]$/.test(pressedKey), (pressedKey) => handled(() => tap({ kind: "button", id: `opt${Number(pressedKey) - 1}` }))())
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
