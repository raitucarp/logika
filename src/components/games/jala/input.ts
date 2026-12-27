import { constant, find, map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { IsometricStage, StagePointer } from "../engine";
import { inBounds, type Cell } from "./rules";
import type { Controller } from "./controller";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import type { Specification } from "./types";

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

const hasHit = (hit: number[] | null): hit is Cell => hit !== null;

export function createInput(
  stage: IsometricStage,
  specification: Specification,
  state: SessionState,
  scene: Scene,
  controller: Controller,
  cast: VoidFunction
) {
  const { hoverNote, toggleSweep, adjustHold, explain, aimAt, clearAim, moveAim, typeKey } = controller;
  const { pickGround, pick, pickExact } = stage;
  const { layout, shore } = scene;

  /** Crossing under the pointer: test each layer's plane from the surface down (layers never overlap on screen). */
  const cellAt = ({ clientX, clientY }: StagePointer): Cell | null => {
    const findCellOnLayer = (index: number) => {
      const point = pickGround(clientX, clientY, layout.layerY(index));
      if (!point) return null;
      const flat = [Math.round(point.z), Math.round(point.x)];
      const cell = layout.layers > 1 ? [...flat, index] : flat;
      return inBounds(specification, cell) ? cell : null;
    };
    const hits = map(range(layout.layers), findCellOnLayer);
    return find(hits, hasHit) ?? null;
  };

  const uiAt = ({ clientX, clientY }: StagePointer): UiHit =>
    pickExact(clientX, clientY, shore.sprites)?.userData ?? {};
  /** A shore sprite within the touch floor of a finger that landed on neither a sprite nor a crossing. */
  const nearUiAt = ({ clientX, clientY }: StagePointer): UiHit => pick(clientX, clientY, shore.sprites)?.userData ?? {};

  const onPointer = (pointer: StagePointer) => {
    const { kind } = pointer;
    if (state.isDone || kind === "up") return;
    const exactUi = uiAt(pointer);
    const hasExactUi = Boolean(exactUi.ui || exactUi.boardNote);
    const cell = hasExactUi ? null : cellAt(pointer);
    const ui = hasExactUi || cell ? exactUi : nearUiAt(pointer);
    if (kind === "move") {
      if (ui.boardNote) hoverNote(ui.boardNote);
      else controller.hover(cell);
      return;
    }
    const whenTool = () => toggleSweep();
    const whenHoldMinus = () => adjustHold(-1);
    const whenHoldPlus = () => adjustHold(1);
    const whenHasBoardNote = () => explain(ui.boardNote ?? "");
    const otherwiseAimAtCell = () => (cell && !state.isBusy ? aimAt(cell) : undefined);
    match(ui.ui)
      .with("tool", whenTool)
      .with("holdMinus", whenHoldMinus)
      .with("holdPlus", whenHoldPlus)
      .when(constant(!!ui.boardNote), whenHasBoardNote)
      .otherwise(otherwiseAimAtCell);
  };

  const onKey = (key: string) => {
    if (state.isDone) return false;
    const arrow = ARROWS[key];
    const whenEnter = () => {
      cast();
      return true;
    };
    const whenEscape = () => {
      clearAim();
      return true;
    };
    const whenSweepKey = () => {
      toggleSweep();
      return true;
    };
    const whenPlusKey = () => {
      adjustHold(1);
      return true;
    };
    const whenMinusKey = () => {
      adjustHold(-1);
      return true;
    };
    const isUsableArrow = () => !!arrow && arrow[0] < specification.axes.length;
    const whenUsableArrow = () => {
      moveAim(arrow[0], arrow[1]);
      return true;
    };
    const otherwiseTypeKey = () => key.length === 1 && typeKey(key);
    return match(key)
      .with("Enter", " ", whenEnter)
      .with("Escape", whenEscape)
      .with("r", "R", whenSweepKey)
      .with("+", "=", whenPlusKey)
      .with("-", "_", whenMinusKey)
      .when(isUsableArrow, whenUsableArrow)
      .otherwise(otherwiseTypeKey);
  };

  return { onPointer, onKey };
}
