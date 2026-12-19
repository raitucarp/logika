import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Actions } from "./actions";
import type { Picks } from "./picks";
import { sameTarget, type SessionState, type Target } from "./state";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: () => unknown) => () => {
  action();
  return true;
};

/**
 * Maps pointer and keyboard input to the actions. Keys: the digits 0–9
 * open the drawer at that place in the window (on a window of ten drawers
 * the digit is the last digit of the code), the arrow keys turn the page,
 * Space or Enter presses Aman while a rule is tested.
 */
export function createInput(stage: IsoStage, state: SessionState, actions: Actions, picks: Picks, width: () => number, onHover: () => void) {
  const { aman, clickCell } = picks;
  const { page, clickSlot } = actions;
  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const hit = stage.pick(clientX, clientY);
    // The Aman chest is only shown while a rule is tested; a hidden chest is not a target.
    if (!hit || !hit.visible) return null;
    return { slot: hit.userData.slot, cell: hit.userData.cell, button: hit.userData.button };
  };

  const tap = (target: Target | null) =>
    match(target ?? {})
      .with({ button: "prev" }, () => page(-1))
      .with({ button: "next" }, () => page(1))
      .with({ button: "aman" }, () => aman())
      .when(({ slot }) => typeof slot === "number", ({ slot }) => clickSlot(slot ?? 0))
      .when(({ cell }) => typeof cell === "string", ({ cell }) => clickCell(cell ?? ""))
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

  const onKey = (key: string) => {
    if (state.isDone) return false;
    return match(key)
      .when((pressedKey) => /^[0-9]$/.test(pressedKey) && Number(pressedKey) < width(), (pressedKey) => handled(() => clickSlot(Number(pressedKey)))())
      .with("ArrowLeft", handled(() => page(-1)))
      .with("ArrowRight", handled(() => page(1)))
      .with(" ", "Enter", handled(() => aman()))
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
