import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Ask } from "./ask";
import type { Controller } from "./controller";
import type { Flow } from "./flow";
import { edgesOf, GHOST, PITCH } from "./layout";
import { keyOf } from "./order";
import type { Rake } from "./rake";
import { headOf } from "./rules";
import type { Target } from "./state";
import type { Pan } from "./types";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: () => unknown) => {
  action();
  return true;
};

/** Index along one axis of the field: inside the window, the faded strip past it (open fields), or nothing. */
const indexOf = (v: number, inner: number, outer: number, count: number, isOpen: boolean) =>
  match(v)
    .when(() => v >= inner && v < outer, () => Math.floor((v - inner) / PITCH))
    .when(() => isOpen && v >= outer && v < outer + GHOST + 0.1, () => count)
    .otherwise(() => null);

/**
 * Maps pointer and keyboard input to the controller. Pressing on a pan
 * rakes it (a deliberate step), and dragging draws on: while the pointer
 * is held, every pan whose middle it crosses is tried as the next step,
 * and crossing back onto the previous pan undoes. Keys: arrows step,
 * Backspace undoes, H asks for a hint, 1–9 pick a lane system or an answer.
 */
export function createInput(stage: IsoStage, flow: Flow, controller: Controller, rake: Rake, ask: Ask) {
  const { step, undo, choose } = rake;
  const { hoverAt, tap } = controller;
  const { pickGround, pick } = stage;
  const { state, scene, view } = flow;
  const { frame } = scene.plan;
  const edges = edgesOf(frame);
  const drag = { last: "" };

  /** The pan under the pointer; `precise` asks for the pan's middle only (for drawing). */
  const panAt = ({ clientX, clientY }: StagePointer, isPrecise: boolean): Pan | null => {
    const point = pickGround(clientX, clientY, 0);
    if (!point) return null;
    const local = scene.site.worldToLocal(point.clone());
    const index = indexOf(local.x, edges.left, edges.right, frame.cols, scene.plan.isOpen);
    const foundIndex = indexOf(local.z, edges.top, edges.bottom, frame.rows, scene.plan.isOpen);
    if (index === null || foundIndex === null) return null;
    const centre = scene.panPoint([foundIndex, index]);
    const isNear = Math.max(Math.abs(local.x - centre.x), Math.abs(local.z - centre.z)) <= (foundIndex >= frame.rows || index >= frame.cols ? 0.24 : 0.3);
    return !isPrecise || isNear ? [foundIndex, index] : null;
  };

  const targetAt = (pointer: StagePointer, isPrecise: boolean): Target | null => {
    const { clientX, clientY } = pointer;
    const button: string | undefined = pick(clientX, clientY, [scene.panel.group])?.userData.button;
    if (button) return { button };
    const pan = panAt(pointer, isPrecise);
    return pan ? { pan: keyOf(pan) } : null;
  };

  const onPointer = (pointer: StagePointer) => {
    if (state.isDone) return;
    match(pointer.kind)
      .with("move", () => {
        hoverAt(targetAt(pointer, false));
        const pan = state.isDrawing ? panAt(pointer, true) : null;
        if (!pan || keyOf(pan) === drag.last) return;
        drag.last = keyOf(pan);
        step(pan, false);
      })
      .with("down", () => {
        const target = targetAt(pointer, false);
        drag.last = target?.pan ?? "";
        state.isDrawing = flow.round().kind === "rake" && !!target?.pan;
        tap(target);
      })
      .with("up", () => {
        state.isDrawing = false;
      })
      .exhaustive();
  };

  const arrow = (dn: number, dm: number) => {
    const [n, m] = headOf(state.path);
    step([n + dn, m + dm], true);
  };

  const onKey = (key: string): boolean => {
    if (state.isDone) return false;
    const round = flow.round();
    const digit = /^[1-9]$/.test(key) ? Number(key) - 1 : -1;
    return match(key)
      .with("Backspace", "Delete", () => handled(undo))
      .with("h", "H", () => handled(() => (round.kind === "rake" ? rake.hint() : ask.hint())))
      .with("ArrowRight", () => handled(() => arrow(0, 1)))
      .with("ArrowLeft", () => handled(() => arrow(0, -1)))
      .with("ArrowDown", () => handled(() => arrow(1, 0)))
      .with("ArrowUp", () => handled(() => arrow(-1, 0)))
      .when(
        () => digit >= 0,
        () =>
          handled(() => {
            if (round.kind === "ask") return ask.answer(digit);
            const lane = view.choosing(round) ? round.choose?.[digit] : undefined;
            if (lane) choose(lane);
          })
      )
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
