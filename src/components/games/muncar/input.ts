import * as THREE from "three";
import { find } from "lodash-es";
import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Actions } from "./act";
import { crateAt } from "./board";
import type { Checking } from "./checking";
import type { Flow } from "./flow";
import { slipAt } from "./geo";
import { stepTo } from "./path";
import type { ShedChoice } from "./rules";
import type { Scene } from "./scene";
import type { SessionState, Target } from "./state";
import type { Dir, Labels } from "./types";

/** Is the object and every ancestor visible? (The picker only checks the hit mesh itself.) */
const shownChain = (node: THREE.Object3D | null): boolean => !node || (node.visible && shownChain(node.parent));

/** Keys for the eight steps: arrows and W/A/S/D for the screen directions, Q/E/Z/C for the grid lines. */
const KEYS: Record<string, Dir> = {
  ArrowUp: [1, 1], w: [1, 1], ArrowDown: [-1, -1], s: [-1, -1],
  ArrowLeft: [-1, 1], a: [-1, 1], ArrowRight: [1, -1], d: [1, -1],
  q: [0, 1], e: [1, 0], z: [-1, 0], c: [0, -1],
};

export interface InputDeps {
  readonly stage: IsoStage;
  readonly labels: Labels;
  readonly state: SessionState;
  readonly flow: Flow;
  readonly scene: Scene;
  readonly act: Actions;
  readonly checking: Checking;
  readonly onHover: () => void;
}

/**
 * Maps pointer and keyboard input to actions. A tap on a neighbouring tile
 * steps (and pushes a crate standing there); a tap on a farther free tile
 * walks there; plaques, shed crates and far stalls answer taps of their own.
 * Keys step, U or Backspace undoes, Escape cancels, digits press plaques.
 */
export function createInput(deps: InputDeps) {
  const { stage, labels, state, flow, scene, act, checking, onHover } = deps;

  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const hit = stage.pick(clientX, clientY);
    const u = hit && shownChain(hit) ? hit.userData : null;
    if (u?.plaque) return { plaque: u.plaque };
    if (typeof u?.shed === "number") return { shed: u.shed };
    if (typeof u?.far === "number") return { far: u.far };
    const crate = u?.crate ? find(state.board.crates, ({ id }) => id === u.crate) : undefined;
    if (crate) return { tile: crate.at };
    const ground = stage.pickGround(clientX, clientY);
    return ground ? { tile: slipAt(scene.site.worldToLocal(ground.clone())) } : null;
  };

  const plaque = (id: string) => {
    scene.plaques.press(id);
    match(id)
      .with("undo", () => act.undo())
      .with("check", () => checking.toggle())
      .otherwise((x) => act.chooseShed(x.replace("shed:", "") as ShedChoice));
  };

  const tap = (target: Target | null) => {
    if (!target || state.isDone) return;
    if (target.plaque) return plaque(target.plaque);
    if (state.checking) return checking.pick(target);
    if (target.shed !== undefined) return act.pickShed(target.shed);
    if (state.shedPick !== null) {
      state.shedPick = null;
      flow.sync();
    }
    if (!target.tile || !flow.idle()) return;
    const direction = stepTo(state.board, target.tile);
    if (direction) return act.stepDir(direction);
    if (crateAt(state.board, target.tile)) return flow.toast(labels.notNear, "info");
    void act.walkTo(target.tile);
  };

  const onPointer = (pointer: StagePointer) => {
    if (state.isDone) return;
    match(pointer.kind)
      .with("move", () => {
        state.hover = targetAt(pointer);
        onHover();
      })
      .with("down", () => tap(targetAt(pointer)))
      .with("up", () => undefined)
      .exhaustive();
  };

  const onKey = (key: string) => {
    if (state.isDone) return false;
    const direction = KEYS[key] ?? KEYS[key.toLowerCase()];
    if (direction) {
      act.stepDir(direction);
      return true;
    }
    return match(key)
      .with("u", "U", "Backspace", () => {
        act.undo();
        return true;
      })
      .with("Escape", () => {
        Object.assign(state, { checking: null, shedPick: null });
        flow.sync();
        return true;
      })
      .when((pressedKey) => /^[1-3]$/.test(pressedKey) && Number(pressedKey) <= scene.plaques.ids().length, (pressedKey) => {
        plaque(scene.plaques.ids()[Number(pressedKey) - 1]);
        return true;
      })
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
