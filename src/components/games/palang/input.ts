import type * as THREE from "three";
import { clamp, constant } from "lodash-es";
import { match } from "ts-pattern";
import type { IsometricStage, StagePointer } from "../engine";
import type { Actions } from "./actions";
import type { Cards } from "./cards";
import { sameTarget, type SessionState, type Target } from "./state";
import type { Specification } from "./types";
import type { GuardedAction } from "../engine/types";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: GuardedAction) => () => {
  action();
  return true;
};

/** Is the object and every ancestor shown? (A hidden row or plaque is not a target.) */
const shown = (node: THREE.Object3D | null): boolean => !node || (node.visible && shown(node.parent));

/**
 * Maps pointer and keyboard input to the actions. Keys: ← → pick a house
 * (column), ↑ answers "on its own list" (or flips/writes its cell of the
 * list in play), ↓ answers "in Ā"; the digits 1–9 press the plaques.
 */
export function createInput(
  stage: IsometricStage,
  specification: Specification,
  state: SessionState,
  actions: Actions,
  cards: Cards,
  onHover: VoidFunction
) {
  const { choose } = cards;
  const { clickCell } = actions;
  const { tags, steps } = specification;
  const length = tags.length;
  const cursor = { column: 0 };

  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const hit = stage.pick(clientX, clientY);
    if (!hit || !shown(hit)) return null;
    return { row: hit.userData.row, column: hit.userData.column, plaque: hit.userData.plaque };
  };

  const tap = (target: Target | null) => {
    const isNumber = ({ plaque }: Target) => typeof plaque === "number";
    const whenNumber = ({ plaque }: Target) => choose(plaque ?? 0);
    const isNumberAndNumber = ({ row, column }: Target) => typeof row === "number" && typeof column === "number";
    const whenNumberAndNumber = ({ row, column }: Target) => clickCell(row ?? 0, column ?? 0);
    return match(target ?? {})
      .when(isNumber, whenNumber)
      .when(isNumberAndNumber, whenNumberAndNumber)
      .otherwise(constant(undefined));
  };

  const onPointer = (pointer: StagePointer) => {
    if (state.isDone) return;
    const target = targetAt(pointer);
    const whenMove = () => {
      if (sameTarget(target, state.hover) || (!target && !state.hover)) return;
      state.hover = target;
      onHover();
    };
    const whenDown = () => tap(target);
    match(pointer.kind).with("move", whenMove).with("down", whenDown).with("up", constant(undefined)).exhaustive();
  };

  /** The row ↑ acts on: the list being tried, else the diagonal. */
  const upRow = (column: number) => (steps[state.step]?.kind === "coba" ? (state.claim ?? column) : column);

  const point = (target: Target) => {
    state.hover = target;
    onHover();
  };

  const move = (columnShift: number) => {
    cursor.column = clamp(cursor.column + columnShift, 0, length - 1);
    point({ row: upRow(cursor.column), column: cursor.column });
  };

  const action = (row: number) => {
    point({ row, column: cursor.column });
    clickCell(row, cursor.column);
  };

  const onKey = (key: string) => {
    if (state.isDone) return false;
    const digit = /^[1-9]$/.test(key) ? Number(key) : null;
    const chooseKeyedPlaque = () => choose((digit ?? 1) - 1);
    const moveCursorLeft = () => move(-1);
    const moveCursorRight = () => move(1);
    const actOnUpperRow = () => action(upRow(cursor.column));
    const actOnComplementRow = () => action(-1);
    return match(key)
      .when(constant(digit !== null), handled(chooseKeyedPlaque))
      .with("ArrowLeft", handled(moveCursorLeft))
      .with("ArrowRight", handled(moveCursorRight))
      .with("ArrowUp", handled(actOnUpperRow))
      .with("ArrowDown", handled(actOnComplementRow))
      .otherwise(constant(false));
  };

  return { onPointer, onKey };
}
