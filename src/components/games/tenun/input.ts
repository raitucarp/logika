import { includes } from "lodash-es";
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

/**
 * Maps pointer and keyboard input to the controller and the flow. Keys:
 * 1–9 use a tool station, a lowercase peg letter toggles it in A, an
 * uppercase spool letter loads it, Enter delivers, Backspace undoes.
 */
export function createInput(stage: IsoStage, state: SessionState, ctl: Controller, flow: Flow) {
  const targetAt = (p: StagePointer): Target | null => {
    const data = stage.pick(p.clientX, p.clientY)?.userData;
    return data ? { peg: data.peg, tool: data.tool, spool: data.spool, thread: data.thread, action: data.action, card: data.card } : null;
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

  const onKey = (key: string) => {
    if (state.done) return false;
    const r = flow.info();
    return match(key)
      .when((k) => /^[1-9]$/.test(k), (k) => handled(() => flow.useTool(Number(k) - 1))())
      .with("Enter", handled(() => void flow.deliver()))
      .with("Backspace", handled(() => flow.undo()))
      .when((k) => includes(r.pegs, k), (k) => handled(() => flow.toggle(k))())
      .when((k) => includes(r.rack, k), (k) => handled(() => flow.load(k))())
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
