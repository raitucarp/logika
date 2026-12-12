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
  ui?: "tool" | "holdMinus" | "holdPlus";
  boardNote?: string;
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

export function createInput(stage: IsoStage, spec: Spec, state: SessionState, scene: Scene, ctl: Controller, cast: () => void) {
  const { layout } = scene;

  /** Crossing under the pointer: test each layer's plane from the surface down (layers never overlap on screen). */
  const cellAt = (p: StagePointer): Cell | null => {
    const hits = map(range(layout.layers), (k) => {
      const g = stage.pickGround(p.clientX, p.clientY, layout.layerY(k));
      if (!g) return null;
      const flat = [Math.round(g.z), Math.round(g.x)];
      const cell = layout.layers > 1 ? [...flat, k] : flat;
      return inBounds(spec, cell) ? cell : null;
    });
    return find(hits, (c): c is Cell => c !== null) ?? null;
  };

  const uiAt = (p: StagePointer): UiHit => (stage.pick(p.clientX, p.clientY, scene.shore.sprites)?.userData ?? {}) as UiHit;

  const onPointer = (p: StagePointer) => {
    if (state.done || p.kind === "up") return;
    const ui = uiAt(p);
    const cell = ui.ui || ui.boardNote ? null : cellAt(p);
    if (p.kind === "move") {
      if (ui.boardNote) ctl.hoverNote(ui.boardNote);
      else ctl.hover(cell);
      return;
    }
    match(ui.ui)
      .with("tool", () => ctl.toggleSweep())
      .with("holdMinus", () => ctl.adjustHold(-1))
      .with("holdPlus", () => ctl.adjustHold(1))
      .when(() => !!ui.boardNote, () => ctl.explain(ui.boardNote ?? ""))
      .otherwise(() => (cell && !state.busy ? ctl.aimAt(cell) : undefined));
  };

  const onKey = (key: string) => {
    if (state.done) return false;
    const arrow = ARROWS[key];
    return match(key)
      .with("Enter", " ", () => {
        cast();
        return true;
      })
      .with("Escape", () => {
        ctl.clearAim();
        return true;
      })
      .with("r", "R", () => {
        ctl.toggleSweep();
        return true;
      })
      .with("+", "=", () => {
        ctl.adjustHold(1);
        return true;
      })
      .with("-", "_", () => {
        ctl.adjustHold(-1);
        return true;
      })
      .when(() => !!arrow && arrow[0] < spec.axes.length, () => {
        ctl.moveAim(arrow[0], arrow[1]);
        return true;
      })
      .otherwise(() => key.length === 1 && ctl.typeKey(key));
  };

  return { onPointer, onKey };
}
