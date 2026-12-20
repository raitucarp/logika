import { match } from "ts-pattern";
import type { IsometricStage, StagePointer } from "../engine";
import type { Controller } from "./controller";
import type { Flow } from "./flow";
import type { SessionState, Target } from "./state";
import { constant } from "lodash-es";
import type { GuardedAction } from "../engine/types";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: GuardedAction) => () => {
  action();
  return true;
};

const isDigitKey = (pressedKey: string) => /^[1-9]$/.test(pressedKey);

/** Maps pointer and keyboard input to controller actions. */
export function createInput(stage: IsometricStage, state: SessionState, controller: Controller, flow: Flow) {
  const { hoverAt, tap, tapIndex, deselect } = controller;
  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const data = stage.pick(clientX, clientY)?.userData;
    return data
      ? {
          harbour: data.harbour,
          card: data.card,
          report: data.report,
          submit: data.submit,
          tab: data.tab,
          note: data.note,
        }
      : null;
  };

  const onPointer = (pointer: StagePointer) => {
    if (state.isDone) return;
    const target = targetAt(pointer);
    const whenMove = () => hoverAt(target);
    const whenDown = () => tap(target);
    match(pointer.kind).with("move", whenMove).with("down", whenDown).with("up", constant(undefined)).exhaustive();
  };

  /** Digits pick the n-th harbour (sail there, or draw from/to it); Enter hands in the ledger page; Esc lets go. */
  const onKey = (key: string) => {
    if (state.isDone) return false;
    const tapNumberedHarbour = () => tapIndex(Number(key) - 1);
    const submitLedgerPage = () => state.phase === "write" && !state.isBusy && flow.submit();
    const releaseHarbour = () => deselect();
    return match(key)
      .when(isDigitKey, handled(tapNumberedHarbour))
      .with("Enter", handled(submitLedgerPage))
      .with("Escape", handled(releaseHarbour))
      .otherwise(constant(false));
  };

  return { onPointer, onKey };
}
