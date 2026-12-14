import { clamp } from "lodash-es";
import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Controller } from "./controller";
import { clothOf, sameTarget, type SessionState, type Target } from "./state";
import type { Spec } from "./types";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (fn: () => unknown) => () => {
  fn();
  return true;
};

/**
 * Maps pointer and keyboard input to the controller. Keys: arrows move the
 * canting over the cloth, Space dots (or picks the column or row), Enter
 * presses the papan's main button, 1–9 answer a question.
 */
export function createInput(stage: IsoStage, spec: Spec, state: SessionState, ctl: Controller, hovered: () => void, toast: (text: string) => void) {
  const targetAt = (p: StagePointer): Target | null => {
    const d = stage.pick(p.clientX, p.clientY)?.userData;
    return d?.kind ? { kind: d.kind, col: d.col, row: d.row, index: d.index, id: d.id } : null;
  };

  const hoverAt = (t: Target | null) => {
    if (sameTarget(t, state.hover) || (!t && !state.hover)) return;
    state.hover = t;
    hovered();
    const note = t && !state.busy && !state.done ? ctl.note(t) : null;
    if (note) toast(note);
  };

  const onPointer = (p: StagePointer) => {
    if (state.done) return;
    const t = targetAt(p);
    match(p.kind)
      .with("move", () => hoverAt(t))
      .with("down", () => {
        hoverAt(t);
        ctl.tap(t);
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
    if (state.done) return false;
    return match(key)
      .with("ArrowLeft", handled(() => move(-1, 0)))
      .with("ArrowRight", handled(() => move(1, 0)))
      .with("ArrowUp", handled(() => move(0, 1)))
      .with("ArrowDown", handled(() => move(0, -1)))
      .with(" ", handled(() => ctl.tap(atCursor())))
      .with("Enter", handled(() => ctl.main()))
      .when((k) => /^[1-9]$/.test(k), (k) => handled(() => ctl.tap({ kind: "button", id: `opt${Number(k) - 1}` }))())
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
