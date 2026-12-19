import { includes, map } from "lodash-es";
import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Controller } from "./controller";
import type { SessionState, Target } from "./state";
import type { Spec } from "./types";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: () => unknown) => () => {
  action();
  return true;
};

/** Maps pointer and keyboard input to controller actions. */
export function createInput(stage: IsoStage, spec: Spec, state: SessionState, controller: Controller) {
  const { hoverAt, tap, tapStall, deselect, undo } = controller;
  const ids = map(spec.stalls, "id");

  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const data = stage.pick(clientX, clientY)?.userData;
    return data ? { stall: data.stall, edge: data.edge, ghost: data.ghost, badge: data.badge, action: data.action } : null;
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

  /** Letters pick stalls (a then b lays a→b, a then a the loop a→a); Enter inspects; X rejects. */
  const onKey = (key: string) => {
    if (state.isDone) return false;
    const letter = key.toLowerCase();
    return match(key)
      .when(() => includes(ids, letter), handled(() => tapStall(letter)))
      .with("Enter", handled(() => tap({ action: "check" })))
      .with("x", "X", handled(() => tap({ action: "reject" })))
      .with("Escape", handled(() => deselect()))
      .with("Backspace", "z", "Z", handled(() => undo()))
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
