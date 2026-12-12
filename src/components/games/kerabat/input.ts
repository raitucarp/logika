import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Controller } from "./controller";
import type { SessionState, Target } from "./state";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (fn: () => unknown) => () => {
  fn();
  return true;
};

/** Maps pointer and keyboard input to controller intents. */
export function createInput(stage: IsoStage, state: SessionState, ctl: Controller) {
  const targetAt = (p: StagePointer): Target | null => {
    const data = stage.pick(p.clientX, p.clientY)?.userData;
    return data ? { fig: data.fig, plot: data.plot, line: data.line, rope: data.rope, declare: data.declare, action: data.action } : null;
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

  /** Space takes the next villager at the gate, digits pick a plot (or a roof count), Enter calls the elder. */
  const onKey = (key: string) => {
    if (state.done) return false;
    return match(key)
      .with(" ", handled(() => ctl.pickGate()))
      .with("Enter", handled(() => ctl.tap({ action: "check" })))
      .with("Escape", handled(() => ctl.deselect()))
      .when(
        (k) => /^[1-9]$/.test(k),
        handled(() => ctl.pickPlot(Number(key)))
      )
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
