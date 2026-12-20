import { constant, includes, map } from "lodash-es";
import { match } from "ts-pattern";
import type { IsometricStage, StagePointer } from "../engine";
import type { Controller } from "./controller";
import type { SessionState, Target } from "./state";
import type { Specification } from "./types";
import type { GuardedAction } from "../engine/types";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: GuardedAction) => () => {
  action();
  return true;
};

/** Maps pointer and keyboard input to controller actions. */
export function createInput(
  stage: IsometricStage,
  specification: Specification,
  state: SessionState,
  controller: Controller
) {
  const { hoverAt, tap, tapStall, deselect, undo } = controller;
  const ids = map(specification.stalls, "id");

  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const data = stage.pick(clientX, clientY)?.userData;
    return data
      ? { stall: data.stall, edge: data.edge, ghost: data.ghost, badge: data.badge, action: data.action }
      : null;
  };

  const onPointer = (pointer: StagePointer) => {
    if (state.isDone) return;
    const target = targetAt(pointer);
    const whenMove = () => hoverAt(target);
    const whenDown = () => tap(target);
    match(pointer.kind).with("move", whenMove).with("down", whenDown).with("up", constant(undefined)).exhaustive();
  };

  /** Letters pick stalls (a then b lays a→b, a then a the loop a→a); Enter inspects; X rejects. */
  const onKey = (key: string) => {
    if (state.isDone) return false;
    const letter = key.toLowerCase();
    const isInIds = () => includes(ids, letter);
    const tapLetterStall = () => tapStall(letter);
    const inspectContract = () => tap({ action: "check" });
    const rejectContract = () => tap({ action: "reject" });
    const releaseStall = () => deselect();
    const undoRibbon = () => undo();
    return match(key)
      .when(isInIds, handled(tapLetterStall))
      .with("Enter", handled(inspectContract))
      .with("x", "X", handled(rejectContract))
      .with("Escape", handled(releaseStall))
      .with("Backspace", "z", "Z", handled(undoRibbon))
      .otherwise(constant(false));
  };

  return { onPointer, onKey };
}
