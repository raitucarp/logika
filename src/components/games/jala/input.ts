import { find, map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import { inBounds, type Cell } from "./rules";
import type { Controller } from "./controller";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import type { Spec } from "./types";

/** Maps pointer and keyboard input to controller intents. */

interface UiHit {
  readonly ui?: "tool" | "holdMinus" | "holdPlus";
  readonly boardNote?: string;
}

/** Arrow keys move the aim along a coordinate: [axis, step]. */
const ARROWS: Record<string, [number, number]> = {
  ArrowRight: [1, 1],
  ArrowLeft: [1, -1],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  PageDown: [2, 1],
  PageUp: [2, -1],
};

export function createInput(stage: IsoStage, spec: Spec, state: SessionState, scene: Scene, controller: Controller, cast: () => void) {
  const { hoverNote, toggleSweep, adjustHold, explain, aimAt, clearAim, moveAim, typeKey } = controller;
  const { pickGround, pick } = stage;
  const { layout, shore } = scene;

  /** Crossing under the pointer: test each layer's plane from the surface down (layers never overlap on screen). */
  const cellAt = ({ clientX, clientY }: StagePointer): Cell | null => {
    const hits = map(range(layout.layers), (index) => {
      const point = pickGround(clientX, clientY, layout.layerY(index));
      if (!point) return null;
      const flat = [Math.round(point.z), Math.round(point.x)];
      const cell = layout.layers > 1 ? [...flat, index] : flat;
      return inBounds(spec, cell) ? cell : null;
    });
    return find(hits, (hit): hit is Cell => hit !== null) ?? null;
  };

  const uiAt = ({ clientX, clientY }: StagePointer): UiHit => (pick(clientX, clientY, shore.sprites)?.userData ?? {});

  const onPointer = (pointer: StagePointer) => {
    const { kind } = pointer;
    if (state.isDone || kind === "up") return;
    const ui = uiAt(pointer);
    const cell = ui.ui || ui.boardNote ? null : cellAt(pointer);
    if (kind === "move") {
      if (ui.boardNote) hoverNote(ui.boardNote);
      else controller.hover(cell);
      return;
    }
    match(ui.ui)
      .with("tool", () => toggleSweep())
      .with("holdMinus", () => adjustHold(-1))
      .with("holdPlus", () => adjustHold(1))
      .when(() => !!ui.boardNote, () => explain(ui.boardNote ?? ""))
      .otherwise(() => (cell && !state.isBusy ? aimAt(cell) : undefined));
  };

  const onKey = (key: string) => {
    if (state.isDone) return false;
    const arrow = ARROWS[key];
    return match(key)
      .with("Enter", " ", () => {
        cast();
        return true;
      })
      .with("Escape", () => {
        clearAim();
        return true;
      })
      .with("r", "R", () => {
        toggleSweep();
        return true;
      })
      .with("+", "=", () => {
        adjustHold(1);
        return true;
      })
      .with("-", "_", () => {
        adjustHold(-1);
        return true;
      })
      .when(() => !!arrow && arrow[0] < spec.axes.length, () => {
        moveAim(arrow[0], arrow[1]);
        return true;
      })
      .otherwise(() => key.length === 1 && typeKey(key));
  };

  return { onPointer, onKey };
}
