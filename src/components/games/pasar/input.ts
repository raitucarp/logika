import { includes, map } from "lodash-es";
import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Controller } from "./controller";
import type { SessionState, Target } from "./state";
import type { Spec } from "./types";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (fn: () => unknown) => () => {
  fn();
  return true;
};

/** Maps pointer and keyboard input to controller actions. */
export function createInput(stage: IsoStage, spec: Spec, state: SessionState, ctl: Controller) {
  const ids = map(spec.stalls, "id");

  const targetAt = (p: StagePointer): Target | null => {
    const data = stage.pick(p.clientX, p.clientY)?.userData;
    return data ? { stall: data.stall, edge: data.edge, ghost: data.ghost, badge: data.badge, action: data.action } : null;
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

  /** Letters pick stalls (a then b lays a→b, a then a the loop a→a); Enter inspects; X rejects. */
  const onKey = (key: string) => {
    if (state.done) return false;
    const letter = key.toLowerCase();
    return match(key)
      .when(() => includes(ids, letter), handled(() => ctl.tapStall(letter)))
      .with("Enter", handled(() => ctl.tap({ action: "check" })))
      .with("x", "X", handled(() => ctl.tap({ action: "reject" })))
      .with("Escape", handled(() => ctl.deselect()))
      .with("Backspace", "z", "Z", handled(() => ctl.undo()))
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
