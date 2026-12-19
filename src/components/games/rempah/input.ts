import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Controller } from "./controller";
import type { Flow } from "./flow";
import type { SessionState, Target } from "./state";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: () => unknown) => () => {
  action();
  return true;
};

/** Maps pointer and keyboard input to controller actions. */
export function createInput(stage: IsoStage, state: SessionState, controller: Controller, flow: Flow) {
  const { hoverAt, tap, tapIndex, deselect } = controller;
  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const data = stage.pick(clientX, clientY)?.userData;
    return data ? { harbour: data.harbour, card: data.card, report: data.report, submit: data.submit, tab: data.tab, note: data.note } : null;
  };

  const onPointer = (pointer: StagePointer) => {
    if (state.isDone) return;
    const target = targetAt(pointer);
    match(pointer.kind)
      .with("move", () => hoverAt(target))
      .with("down", () => tap(target))
      .with("up", () => undefined)
      .exhaustive();
  };

  /** Digits pick the n-th harbour (sail there, or draw from/to it); Enter hands in the ledger page; Esc lets go. */
  const onKey = (key: string) => {
    if (state.isDone) return false;
    return match(key)
      .when((pressedKey) => /^[1-9]$/.test(pressedKey), handled(() => tapIndex(Number(key) - 1)))
      .with("Enter", handled(() => state.phase === "write" && !state.isBusy && flow.submit()))
      .with("Escape", handled(() => deselect()))
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
