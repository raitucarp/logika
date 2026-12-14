import type * as THREE from "three";
import { clamp } from "lodash-es";
import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Actions } from "./actions";
import type { Cards } from "./cards";
import { sameTarget, type SessionState, type Target } from "./state";
import type { Spec } from "./types";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (fn: () => unknown) => () => {
  fn();
  return true;
};

/** Is the object and every ancestor shown? (A hidden row or plaque is not a target.) */
const shown = (o: THREE.Object3D | null): boolean => !o || (o.visible && shown(o.parent));

/**
 * Maps pointer and keyboard input to the actions. Keys: ← → pick a house
 * (column), ↑ answers "on its own list" (or flips/writes its cell of the
 * list in play), ↓ answers "in Ā"; the digits 1–9 press the plaques.
 */
export function createInput(stage: IsoStage, spec: Spec, state: SessionState, actions: Actions, cards: Cards, onHover: () => void) {
  const n = spec.tags.length;
  const cursor = { col: 0 };

  const targetAt = (p: StagePointer): Target | null => {
    const hit = stage.pick(p.clientX, p.clientY);
    if (!hit || !shown(hit)) return null;
    return { row: hit.userData.row, col: hit.userData.col, plaque: hit.userData.plaque };
  };

  const tap = (t: Target | null) =>
    match(t ?? {})
      .when((x) => typeof x.plaque === "number", (x) => cards.choose(x.plaque ?? 0))
      .when((x) => typeof x.row === "number" && typeof x.col === "number", (x) => actions.clickCell(x.row ?? 0, x.col ?? 0))
      .otherwise(() => undefined);

  const onPointer = (p: StagePointer) => {
    if (state.done) return;
    const t = targetAt(p);
    match(p.kind)
      .with("move", () => {
        if (sameTarget(t, state.hover) || (!t && !state.hover)) return;
        state.hover = t;
        onHover();
      })
      .with("down", () => tap(t))
      .with("up", () => undefined)
      .exhaustive();
  };

  /** The row ↑ acts on: the list being tried, else the diagonal. */
  const upRow = (col: number) => (spec.steps[state.step]?.kind === "coba" ? (state.claim ?? col) : col);

  const point = (t: Target) => {
    state.hover = t;
    onHover();
  };

  const move = (d: number) => {
    cursor.col = clamp(cursor.col + d, 0, n - 1);
    point({ row: upRow(cursor.col), col: cursor.col });
  };

  const act = (row: number) => {
    point({ row, col: cursor.col });
    actions.clickCell(row, cursor.col);
  };

  const onKey = (key: string) => {
    if (state.done) return false;
    const digit = /^[1-9]$/.test(key) ? Number(key) : null;
    return match(key)
      .when(() => digit !== null, handled(() => cards.choose((digit ?? 1) - 1)))
      .with("ArrowLeft", handled(() => move(-1)))
      .with("ArrowRight", handled(() => move(1)))
      .with("ArrowUp", handled(() => act(upRow(cursor.col))))
      .with("ArrowDown", handled(() => act(-1)))
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
