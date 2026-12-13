import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Controller } from "./controller";
import type { Flow } from "./flow";
import type { SessionState, Target } from "./state";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (fn: () => unknown) => () => {
  fn();
  return true;
};

/** Maps pointer and keyboard input to controller actions. */
export function createInput(stage: IsoStage, state: SessionState, ctl: Controller, flow: Flow) {
  const targetAt = (p: StagePointer): Target | null => {
    const data = stage.pick(p.clientX, p.clientY)?.userData;
    return data ? { harbour: data.harbour, card: data.card, report: data.report, submit: data.submit, tab: data.tab, note: data.note } : null;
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

  /** Digits pick the n-th harbour (sail there, or draw from/to it); Enter hands in the ledger page; Esc lets go. */
  const onKey = (key: string) => {
    if (state.done) return false;
    return match(key)
      .when((k) => /^[1-9]$/.test(k), handled(() => ctl.tapIndex(Number(key) - 1)))
      .with("Enter", handled(() => state.phase === "write" && !state.busy && flow.submit()))
      .with("Escape", handled(() => ctl.deselect()))
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
