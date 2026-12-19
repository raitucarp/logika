import { inRange } from "lodash-es";
import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import { MAT_Y } from "./layout";
import type { Controller, PickData } from "./controller";
import type { Flow } from "./flow";
import type { Scene } from "./scene";
import { orderOf, type SessionState } from "./state";
import type { Cell, Spec } from "./types";

/** Maps pointer and keyboard input to controller intents. */

/** Arrow keys move the cursor: rows (first element) with up/down, columns (second) with left/right. */
const ARROWS: Record<string, Cell> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
};

export function createInput(stage: IsoStage, spec: Spec, state: SessionState, scene: Scene, controller: Controller, flow: Flow) {
  const { choose, toast } = flow;
  const { selectTool, hoverThing, hoverCell, applyAt, applyCursor, dropTool, moveCursor } = controller;
  const { pickGround, pick } = stage;
  const n = spec.members.length;

  const cellAt = ({ clientX, clientY }: StagePointer): Cell | null => {
    const point = pickGround(clientX, clientY, MAT_Y);
    if (!point) return null;
    const [i, j] = [Math.round(point.z), Math.round(point.x)];
    return inRange(i, 0, n) && inRange(j, 0, n) ? [i, j] : null;
  };

  const thingAt = ({ clientX, clientY }: StagePointer): PickData | null => {
    const targets = [...scene.rack.targets(), scene.board.hit, ...scene.loom.notes];
    const hit = pick(clientX, clientY, targets);
    return hit ? hit.userData : null;
  };

  const press = (data: PickData) =>
    match(data)
      .when(({ tool }) => !!tool, ({ tool }) => (tool ? selectTool(tool) : undefined))
      .when(({ choice }) => choice !== undefined, ({ choice }) => choose(choice ?? -1))
      .when(({ deliver }) => !!deliver, () => flow.deliver())
      .otherwise(({ note }) => (note ? toast(note, "info") : undefined));

  const onPointer = (pointer: StagePointer) => {
    const { kind } = pointer;
    if (state.isDone || kind === "up") return;
    const thing = thingAt(pointer);
    if (kind === "move") return thing ? hoverThing(thing) : hoverCell(cellAt(pointer));
    if (thing) return press(thing);
    const cell = cellAt(pointer);
    if (cell) {
      state.cursor = null;
      applyAt(cell);
    }
  };

  const digit = (key: string) => {
    const k = Number(key) - 1;
    const order = orderOf(spec, state);
    if (order.kind === "decode") choose(k);
    else if (spec.tools[k]) selectTool(spec.tools[k].kind);
  };

  const onKey = (key: string) => {
    if (state.isDone) return false;
    const arrow = ARROWS[key];
    return match(key)
      .with("Enter", () => {
        flow.deliver();
        return true;
      })
      .with(" ", () => {
        applyCursor();
        return true;
      })
      .with("Escape", () => {
        dropTool();
        return true;
      })
      .when(
        () => !!arrow,
        () => {
          moveCursor(arrow[0], arrow[1]);
          return true;
        }
      )
      .when(
        () => /^[1-9]$/.test(key),
        () => {
          digit(key);
          return true;
        }
      )
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
