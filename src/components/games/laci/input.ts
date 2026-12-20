import { match } from "ts-pattern";
import type { IsometricStage, StagePointer } from "../engine";
import type { Actions } from "./actions";
import type { Picks } from "./picks";
import { sameTarget, type SessionState, type Target } from "./state";
import { constant } from "lodash-es";
import type { GuardedAction } from "../engine/types";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: GuardedAction) => () => {
  action();
  return true;
};

type WidthFunction = () => number;

/**
 * Maps pointer and keyboard input to the actions. Keys: the digits 0–9
 * open the drawer at that place in the window (on a window of ten drawers
 * the digit is the last digit of the code), the arrow keys turn the page,
 * Space or Enter presses Aman while a rule is tested.
 */
export function createInput(
  stage: IsometricStage,
  state: SessionState,
  actions: Actions,
  picks: Picks,
  width: WidthFunction,
  onHover: VoidFunction
) {
  const { aman, clickCell } = picks;
  const { page, clickSlot } = actions;
  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const hit = stage.pick(clientX, clientY);
    // The Aman chest is only shown while a rule is tested; a hidden chest is not a target.
    if (!hit || !hit.visible) return null;
    return { slot: hit.userData.slot, cell: hit.userData.cell, button: hit.userData.button };
  };

  const tap = (target: Target | null) => {
    const whenPreviousButton = () => page(-1);
    const whenNext = () => page(1);
    const whenAman = () => aman();
    const isNumber = ({ slot }: Target) => typeof slot === "number";
    const whenNumber = ({ slot }: Target) => clickSlot(slot ?? 0);
    const isString = ({ cell }: Target) => typeof cell === "string";
    const whenString = ({ cell }: Target) => clickCell(cell ?? "");
    return match(target ?? {})
      .with({ button: "prev" }, whenPreviousButton)
      .with({ button: "next" }, whenNext)
      .with({ button: "aman" }, whenAman)
      .when(isNumber, whenNumber)
      .when(isString, whenString)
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

  const onKey = (key: string) => {
    if (state.isDone) return false;
    const isDrawerKey = (pressedKey: string) => /^[0-9]$/.test(pressedKey) && Number(pressedKey) < width();
    const whenDrawerKey = (pressedKey: string) => {
      const openKeyedDrawer = () => clickSlot(Number(pressedKey));
      return handled(openKeyedDrawer)();
    };
    const whenPreviousButton = () => page(-1);
    const showNextPage = () => page(1);
    const declareSafe = () => aman();
    return match(key)
      .when(isDrawerKey, whenDrawerKey)
      .with("ArrowLeft", handled(whenPreviousButton))
      .with("ArrowRight", handled(showNextPage))
      .with(" ", "Enter", handled(declareSafe))
      .otherwise(constant(false));
  };

  return { onPointer, onKey };
}
