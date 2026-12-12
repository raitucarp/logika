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

export function createInput(stage: IsoStage, spec: Spec, state: SessionState, scene: Scene, ctl: Controller, flow: Flow) {
  const n = spec.members.length;

  const cellAt = (p: StagePointer): Cell | null => {
    const g = stage.pickGround(p.clientX, p.clientY, MAT_Y);
    if (!g) return null;
    const [i, j] = [Math.round(g.z), Math.round(g.x)];
    return inRange(i, 0, n) && inRange(j, 0, n) ? [i, j] : null;
  };

  const thingAt = (p: StagePointer): PickData | null => {
    const targets = [...scene.rack.targets(), scene.board.hit, ...scene.loom.notes];
    const hit = stage.pick(p.clientX, p.clientY, targets);
    return hit ? (hit.userData as PickData) : null;
  };

  const press = (data: PickData) =>
    match(data)
      .when((x) => !!x.tool, (x) => (x.tool ? ctl.selectTool(x.tool) : undefined))
      .when((x) => x.choice !== undefined, (x) => flow.choose(x.choice ?? -1))
      .when((x) => !!x.deliver, () => flow.deliver())
      .otherwise((x) => (x.note ? flow.toast(x.note, "info") : undefined));

  const onPointer = (p: StagePointer) => {
    if (state.done || p.kind === "up") return;
    const thing = thingAt(p);
    if (p.kind === "move") return thing ? ctl.hoverThing(thing) : ctl.hoverCell(cellAt(p));
    if (thing) return press(thing);
    const cell = cellAt(p);
    if (cell) {
      state.cursor = null;
      ctl.applyAt(cell);
    }
  };

  const digit = (key: string) => {
    const k = Number(key) - 1;
    const order = orderOf(spec, state);
    if (order.kind === "decode") flow.choose(k);
    else if (spec.tools[k]) ctl.selectTool(spec.tools[k].kind);
  };

  const onKey = (key: string) => {
    if (state.done) return false;
    const arrow = ARROWS[key];
    return match(key)
      .with("Enter", () => {
        flow.deliver();
        return true;
      })
      .with(" ", () => {
        ctl.applyCursor();
        return true;
      })
      .with("Escape", () => {
        ctl.dropTool();
        return true;
      })
      .when(
        () => !!arrow,
        () => {
          ctl.moveCursor(arrow[0], arrow[1]);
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
