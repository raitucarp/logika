import type * as THREE from "three";
import { clamp } from "lodash-es";
import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Actions } from "./actions";
import type { Cards } from "./cards";
import { sameTarget, type SessionState, type Target } from "./state";
import type { Spec } from "./types";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: () => unknown) => () => {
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
export function createInput(stage: IsoStage, spec: Spec, state: SessionState, actions: Actions, cards: Cards, onHover: () => void) {
  const { choose } = cards;
  const { clickCell } = actions;
  const { tags, steps } = spec;
  const n = tags.length;
  const cursor = { col: 0 };

  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const hit = stage.pick(clientX, clientY);
    if (!hit || !shown(hit)) return null;
    return { row: hit.userData.row, col: hit.userData.col, plaque: hit.userData.plaque };
  };

  const tap = (target: Target | null) =>
    match(target ?? {})
      .when(({ plaque }) => typeof plaque === "number", ({ plaque }) => choose(plaque ?? 0))
      .when(({ row, col }) => typeof row === "number" && typeof col === "number", ({ row, col }) => clickCell(row ?? 0, col ?? 0))
      .otherwise(() => undefined);

  const onPointer = (pointer: StagePointer) => {
    if (state.isDone) return;
    const target = targetAt(pointer);
    match(pointer.kind)
      .with("move", () => {
        if (sameTarget(target, state.hover) || (!target && !state.hover)) return;
        state.hover = target;
        onHover();
      })
      .with("down", () => tap(target))
      .with("up", () => undefined)
      .exhaustive();
  };

  /** The row ↑ acts on: the list being tried, else the diagonal. */
  const upRow = (col: number) => (steps[state.step]?.kind === "coba" ? (state.claim ?? col) : col);

  const point = (target: Target) => {
    state.hover = target;
    onHover();
  };

  const move = (d: number) => {
    cursor.col = clamp(cursor.col + d, 0, n - 1);
    point({ row: upRow(cursor.col), col: cursor.col });
  };

  const act = (row: number) => {
    point({ row, col: cursor.col });
    clickCell(row, cursor.col);
  };

  const onKey = (key: string) => {
    if (state.isDone) return false;
    const digit = /^[1-9]$/.test(key) ? Number(key) : null;
    return match(key)
      .when(() => digit !== null, handled(() => choose((digit ?? 1) - 1)))
      .with("ArrowLeft", handled(() => move(-1)))
      .with("ArrowRight", handled(() => move(1)))
      .with("ArrowUp", handled(() => act(upRow(cursor.col))))
      .with("ArrowDown", handled(() => act(-1)))
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
