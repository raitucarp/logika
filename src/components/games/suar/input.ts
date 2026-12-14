import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Controller } from "./controller";
import type { Edit } from "./edit";
import type { Flow } from "./flow";
import { current, type Target } from "./state";
import { dialValues } from "./text";
import type { Watch } from "./watch";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (fn: () => unknown) => {
  fn();
  return true;
};

/**
 * Maps pointer and keyboard input to the controller. Keys: Enter closes
 * the book; 1–9 light the lamp with the desk's n-th value, 0 or G keeps
 * it dark; Tab and the arrow keys choose another waiting boat.
 */
export function createInput(stage: IsoStage, f: Flow, ctl: Controller, edit: Edit, watch: Watch) {
  const { state, spec } = f;
  const targetAt = (p: StagePointer): Target | null => {
    const d = stage.pick(p.clientX, p.clientY)?.userData;
    return d ? { cell: d.cell, row: d.row, col: d.col, button: d.button, boat: d.boat } : null;
  };

  const onPointer = (p: StagePointer) => {
    if (state.done) return;
    const t = targetAt(p);
    match(p.kind)
      .with("move", () => ctl.hoverAt(t))
      .with("down", () => ctl.tap(t))
      .with("up", () => undefined)
      .exhaustive();
  };

  const onKey = (key: string): boolean => {
    if (state.done) return false;
    const values = dialValues(spec, !!current(state)?.spec.reverse);
    const value = /^[1-9]$/.test(key) ? values[Number(key) - 1] : undefined;
    return match(state.phase)
      .with("edit", () => (key === "Enter" ? handled(edit.close) : false))
      .with("watch", () =>
        match(key.toLowerCase())
          .when(() => value !== undefined, () => handled(() => watch.answer(value ?? null)))
          .with("0", "g", () => handled(() => watch.answer(null)))
          .with("tab", "arrowright", "arrowdown", () => handled(() => watch.cycle(1)))
          .with("arrowleft", "arrowup", () => handled(() => watch.cycle(-1)))
          .otherwise(() => false)
      )
      .exhaustive();
  };

  return { onPointer, onKey };
}
