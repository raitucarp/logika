import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Actions } from "./actions";
import type { Picks } from "./picks";
import { sameTarget, type SessionState, type Target } from "./state";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (fn: () => unknown) => () => {
  fn();
  return true;
};

/**
 * Maps pointer and keyboard input to the actions. Keys: the digits 0–9
 * open the drawer at that place in the window (on a window of ten drawers
 * the digit is the last digit of the code), the arrow keys turn the page,
 * Space or Enter presses Aman while a rule is tested.
 */
export function createInput(stage: IsoStage, state: SessionState, actions: Actions, picks: Picks, width: () => number, onHover: () => void) {
  const targetAt = (p: StagePointer): Target | null => {
    const hit = stage.pick(p.clientX, p.clientY);
    // The Aman chest is only shown while a rule is tested; a hidden chest is not a target.
    if (!hit || !hit.visible) return null;
    return { slot: hit.userData.slot, cell: hit.userData.cell, button: hit.userData.button };
  };

  const tap = (t: Target | null) =>
    match(t ?? {})
      .with({ button: "prev" }, () => actions.page(-1))
      .with({ button: "next" }, () => actions.page(1))
      .with({ button: "aman" }, () => picks.aman())
      .when((x) => typeof x.slot === "number", (x) => actions.clickSlot(x.slot ?? 0))
      .when((x) => typeof x.cell === "string", (x) => picks.clickCell(x.cell ?? ""))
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

  const onKey = (key: string) => {
    if (state.done) return false;
    return match(key)
      .when((k) => /^[0-9]$/.test(k) && Number(k) < width(), (k) => handled(() => actions.clickSlot(Number(k)))())
      .with("ArrowLeft", handled(() => actions.page(-1)))
      .with("ArrowRight", handled(() => actions.page(1)))
      .with(" ", "Enter", handled(() => picks.aman()))
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
