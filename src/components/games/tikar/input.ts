import { constant, inRange } from "lodash-es";
import { match } from "ts-pattern";
import type { IsometricStage, StagePointer } from "../engine";
import { MATERIAL_Y } from "./layout";
import type { Controller, PickData } from "./controller";
import type { Flow } from "./flow";
import type { Scene } from "./scene";
import { orderOf, type SessionState } from "./state";
import type { Cell, Specification } from "./types";

/** Maps pointer and keyboard input to controller intents. */

/** Arrow keys move the cursor: rows (first element) with up/down, columns (second) with left/right. */
const ARROWS: Record<string, Cell> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
};

export function createInput(
  stage: IsometricStage,
  specification: Specification,
  state: SessionState,
  scene: Scene,
  controller: Controller,
  flow: Flow
) {
  const { choose, toast } = flow;
  const { selectTool, hoverThing, hoverCell, applyAt, applyCursor, dropTool, moveCursor } = controller;
  const { pickGround, pick, pickExact } = stage;
  const length = specification.members.length;

  const cellAt = ({ clientX, clientY }: StagePointer): Cell | null => {
    const point = pickGround(clientX, clientY, MATERIAL_Y);
    if (!point) return null;
    const [index, innerIndex] = [Math.round(point.z), Math.round(point.x)];
    return inRange(index, 0, length) && inRange(innerIndex, 0, length) ? [index, innerIndex] : null;
  };

  const thingTargets = () => [...scene.rack.targets(), scene.board.hit, ...scene.loom.notes];
  const thingAt = ({ clientX, clientY }: StagePointer): PickData | null => {
    const hit = pickExact(clientX, clientY, thingTargets());
    return hit ? hit.userData : null;
  };
  /** A plaque or note within the touch floor of a finger that landed on neither a plaque nor a loom cell. */
  const nearThingAt = ({ clientX, clientY }: StagePointer): PickData | null => {
    const hit = pick(clientX, clientY, thingTargets());
    return hit ? hit.userData : null;
  };

  const press = (data: PickData) => {
    const hasTool = ({ tool }: PickData) => !!tool;
    const whenHasTool = ({ tool }: PickData) => (tool ? selectTool(tool) : undefined);
    const hasChoice = ({ choice }: PickData) => choice !== undefined;
    const whenHasChoice = ({ choice }: PickData) => choose(choice ?? -1);
    const hasDeliver = ({ deliver }: PickData) => !!deliver;
    const whenHasDeliver = () => flow.deliver();
    const otherwiseToastNote = ({ note }: PickData) => (note ? toast(note, "info") : undefined);
    return match(data)
      .when(hasTool, whenHasTool)
      .when(hasChoice, whenHasChoice)
      .when(hasDeliver, whenHasDeliver)
      .otherwise(otherwiseToastNote);
  };

  const onPointer = (pointer: StagePointer) => {
    const { kind } = pointer;
    if (state.isDone || kind === "up") return;
    const exactThing = thingAt(pointer);
    const cell = exactThing ? null : cellAt(pointer);
    const thing = exactThing || cell ? exactThing : nearThingAt(pointer);
    if (kind === "move") return thing ? hoverThing(thing) : hoverCell(cell);
    if (thing) return press(thing);
    if (cell) {
      state.cursor = null;
      applyAt(cell);
    }
  };

  const digit = (key: string) => {
    const slotIndex = Number(key) - 1;
    const order = orderOf(specification, state);
    if (order.kind === "decode") {
      choose(slotIndex);
      return;
    }
    if (specification.tools[slotIndex]) selectTool(specification.tools[slotIndex].kind);
  };

  const onKey = (key: string) => {
    if (state.isDone) return false;
    const arrow = ARROWS[key];
    const whenEnter = () => {
      flow.deliver();
      return true;
    };
    const whenSpace = () => {
      applyCursor();
      return true;
    };
    const whenEscape = () => {
      dropTool();
      return true;
    };
    const whenHasArrow = () => {
      moveCursor(arrow[0], arrow[1]);
      return true;
    };
    const isDigitKey = () => /^[1-9]$/.test(key);
    const whenDigitKey = () => {
      digit(key);
      return true;
    };
    return match(key)
      .with("Enter", whenEnter)
      .with(" ", whenSpace)
      .with("Escape", whenEscape)
      .when(constant(!!arrow), whenHasArrow)
      .when(isDigitKey, whenDigitKey)
      .otherwise(constant(false));
  };

  return { onPointer, onKey };
}
