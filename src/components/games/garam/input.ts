import { match } from "ts-pattern";
import type { IsometricStage, StagePointer } from "../engine";
import type { Ask } from "./ask";
import type { Controller } from "./controller";
import type { Flow } from "./flow";
import { edgesOf, GHOST, PITCH } from "./layout";
import { keyOf } from "./order";
import type { Rake } from "./rake";
import { headOf } from "./rules";
import type { Target } from "./state";
import type { Pan } from "./types";
import { constant } from "lodash-es";
import type { GuardedAction } from "../engine/types";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: GuardedAction) => {
  action();
  return true;
};

/** Index along one axis of the field: inside the window, the faded strip past it (open fields), or nothing. */
const indexOf = (coordinate: number, inner: number, outer: number, count: number, isOpen: boolean) => {
  const whenInsideWindow = () => Math.floor((coordinate - inner) / PITCH);
  return match(coordinate)
    .when(constant(coordinate >= inner && coordinate < outer), whenInsideWindow)
    .when(constant(isOpen && coordinate >= outer && coordinate < outer + GHOST + 0.1), constant(count))
    .otherwise(constant(null));
};

/**
 * Maps pointer and keyboard input to the controller. Pressing on a pan
 * rakes it (a deliberate step), and dragging draws on: while the pointer
 * is held, every pan whose middle it crosses is tried as the next step,
 * and crossing back onto the previous pan undoes. Keys: arrows step,
 * Backspace undoes, H asks for a hint, 1–9 pick a lane system or an answer.
 */
export function createInput(stage: IsometricStage, flow: Flow, controller: Controller, rake: Rake, ask: Ask) {
  const { step, undo, choose } = rake;
  const { hoverAt, tap } = controller;
  const { pickGround, pick, pickExact } = stage;
  const { state, scene, view } = flow;
  const { frame } = scene.plan;
  const edges = edgesOf(frame);
  const drag = { last: "" };

  /** The pan under the pointer; `precise` asks for the pan's middle only (for drawing). */
  const panAt = ({ clientX, clientY }: StagePointer, isPrecise: boolean): Pan | null => {
    const point = pickGround(clientX, clientY, 0);
    if (!point) return null;
    const local = scene.site.worldToLocal(point.clone());
    const index = indexOf(local.x, edges.left, edges.right, frame.columns, scene.plan.isOpen);
    const foundIndex = indexOf(local.z, edges.top, edges.bottom, frame.rows, scene.plan.isOpen);
    if (index === null || foundIndex === null) return null;
    const centre = scene.panPoint([foundIndex, index]);
    const isNear =
      Math.max(Math.abs(local.x - centre.x), Math.abs(local.z - centre.z)) <=
      (foundIndex >= frame.rows || index >= frame.columns ? 0.24 : 0.3);
    return !isPrecise || isNear ? [foundIndex, index] : null;
  };

  /** A button right under the pointer, then a pan, then (for a finger) a button within the touch floor. */
  const targetAt = (pointer: StagePointer, isPrecise: boolean): Target | null => {
    const { clientX, clientY } = pointer;
    const button: string | undefined = pickExact(clientX, clientY, [scene.panel.group])?.userData.button;
    if (button) return { button };
    const pan = panAt(pointer, isPrecise);
    if (pan) return { pan: keyOf(pan) };
    const nearButton: string | undefined = pick(clientX, clientY, [scene.panel.group])?.userData.button;
    return nearButton ? { button: nearButton } : null;
  };

  const onPointer = (pointer: StagePointer) => {
    if (state.isDone) return;
    const whenMove = () => {
      hoverAt(targetAt(pointer, false));
      const pan = state.isDrawing ? panAt(pointer, true) : null;
      if (!pan || keyOf(pan) === drag.last) return;
      drag.last = keyOf(pan);
      step(pan, false);
    };
    const whenDown = () => {
      const target = targetAt(pointer, false);
      drag.last = target?.pan ?? "";
      state.isDrawing = flow.round().kind === "rake" && !!target?.pan;
      tap(target);
    };
    const whenUp = () => {
      state.isDrawing = false;
    };
    match(pointer.kind).with("move", whenMove).with("down", whenDown).with("up", whenUp).exhaustive();
  };

  const arrow = (rowStep: number, columnStep: number) => {
    const [row, column] = headOf(state.path);
    step([row + rowStep, column + columnStep], true);
  };

  const onKey = (key: string): boolean => {
    if (state.isDone) return false;
    const round = flow.round();
    const digit = /^[1-9]$/.test(key) ? Number(key) - 1 : -1;
    const whenBackspaceOrDelete = () => handled(undo);
    const whenHintKey = () => {
      const showHint = () => (round.kind === "rake" ? rake.hint() : ask.hint());
      return handled(showHint);
    };
    const whenArrowRight = () => {
      const moveArrowRight = () => arrow(0, 1);
      return handled(moveArrowRight);
    };
    const whenArrowLeft = () => {
      const moveArrowLeft = () => arrow(0, -1);
      return handled(moveArrowLeft);
    };
    const whenArrowDown = () => {
      const moveArrowDown = () => arrow(1, 0);
      return handled(moveArrowDown);
    };
    const whenArrowUp = () => {
      const moveArrowUp = () => arrow(-1, 0);
      return handled(moveArrowUp);
    };
    const whenDigitAboveZero = () => {
      const chooseByDigit = () => {
        if (round.kind === "ask") return ask.answer(digit);
        const lane = view.choosing(round) ? round.choose?.[digit] : undefined;
        if (lane) choose(lane);
      };
      return handled(chooseByDigit);
    };
    return match(key)
      .with("Backspace", "Delete", whenBackspaceOrDelete)
      .with("h", "H", whenHintKey)
      .with("ArrowRight", whenArrowRight)
      .with("ArrowLeft", whenArrowLeft)
      .with("ArrowDown", whenArrowDown)
      .with("ArrowUp", whenArrowUp)
      .when(constant(digit >= 0), whenDigitAboveZero)
      .otherwise(constant(false));
  };

  return { onPointer, onKey };
}
