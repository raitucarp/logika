import * as THREE from "three";
import { constant, find } from "lodash-es";
import { match } from "ts-pattern";
import type { IsometricStage, StagePointer } from "../engine";
import type { Actions } from "./act";
import { crateAt, walkable } from "./board";
import type { Checking } from "./checking";
import type { Flow } from "./flow";
import { slipAt } from "./geometry";
import { stepTo } from "./path";
import type { ShedChoice } from "./rules";
import type { Scene } from "./scene";
import type { SessionState, Target } from "./state";
import type { Direction, Labels, Specification } from "./types";
import type { Crate } from "./board";

/** Is the object and every ancestor visible? (The picker only checks the hit mesh itself.) */
const shownChain = (node: THREE.Object3D | null): boolean => !node || (node.visible && shownChain(node.parent));

/** Keys for the eight steps: arrows and W/A/S/D for the screen directions, Q/E/Z/C for the grid lines. */
const KEYS: Record<string, Direction> = {
  ArrowUp: [1, 1],
  w: [1, 1],
  ArrowDown: [-1, -1],
  s: [-1, -1],
  ArrowLeft: [-1, 1],
  a: [-1, 1],
  ArrowRight: [1, -1],
  d: [1, -1],
  q: [0, 1],
  e: [1, 0],
  z: [-1, 0],
  c: [0, -1],
};

export interface InputDependencies {
  readonly stage: IsometricStage;
  readonly specification: Specification;
  readonly labels: Labels;
  readonly state: SessionState;
  readonly flow: Flow;
  readonly scene: Scene;
  readonly actions: Actions;
  readonly checking: Checking;
  readonly onHover: () => void;
}

/**
 * Maps pointer and keyboard input to actions. A tap on a neighbouring tile
 * steps (and pushes a crate standing there); a tap on a farther free tile
 * walks there; plaques, shed crates and far stalls answer taps of their own.
 * Keys step, U or Backspace undoes, Escape cancels, digits press plaques.
 */
export function createInput(dependencies: InputDependencies) {
  const { stage, specification, labels, state, flow, scene, actions, checking, onHover } = dependencies;

  const targetFrom = (hit: THREE.Object3D | null): Target | null => {
    const hitData = hit && shownChain(hit) ? hit.userData : null;
    if (hitData?.plaque) return { plaque: hitData.plaque };
    if (typeof hitData?.shed === "number") return { shed: hitData.shed };
    if (typeof hitData?.far === "number") return { far: hitData.far };
    const hasCrateId = ({ id }: Crate) => id === hitData?.crate;
    const crate = hitData?.crate ? find(state.board.crates, hasCrateId) : undefined;
    if (crate) return { tile: crate.at };
    return null;
  };

  /**
   * What lies right under the pointer, then the floor tile there; floor tiles touch their neighbours, so only a
   * finger off the floor takes the nearest target within the touch floor. Off the floor, the old tile still stands.
   */
  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const exactTarget = targetFrom(stage.pickExact(clientX, clientY));
    if (exactTarget) return exactTarget;
    const ground = stage.pickGround(clientX, clientY);
    const tile = ground ? slipAt(scene.site.worldToLocal(ground.clone())) : null;
    if (tile && walkable(specification, tile)) return { tile };
    const nearTarget = targetFrom(stage.pick(clientX, clientY));
    return nearTarget ?? (tile ? { tile } : null);
  };

  const plaque = (id: string) => {
    scene.plaques.press(id);
    const whenUndo = () => actions.undo();
    const whenCheck = () => checking.toggle();
    const otherwiseChooseShed = (x: string) => actions.chooseShed(x.replace("shed:", "") as ShedChoice);
    match(id).with("undo", whenUndo).with("check", whenCheck).otherwise(otherwiseChooseShed);
  };

  const tap = (target: Target | null) => {
    if (!target || state.isDone) return;
    if (target.plaque) return plaque(target.plaque);
    if (state.checking) return checking.pick(target);
    if (target.shed !== undefined) return actions.pickShed(target.shed);
    if (state.shedPick !== null) {
      state.shedPick = null;
      flow.synchronize();
    }
    if (!target.tile || !flow.idle()) return;
    const direction = stepTo(state.board, target.tile);
    if (direction) return actions.stepDirection(direction);
    if (crateAt(state.board, target.tile)) return flow.toast(labels.notNear, "info");
    void actions.walkTo(target.tile);
  };

  const onPointer = (pointer: StagePointer) => {
    if (state.isDone) return;
    const whenMove = () => {
      state.hover = targetAt(pointer);
      onHover();
    };
    const whenDown = () => tap(targetAt(pointer));
    match(pointer.kind).with("move", whenMove).with("down", whenDown).with("up", constant(undefined)).exhaustive();
  };

  const onKey = (key: string) => {
    if (state.isDone) return false;
    const direction = KEYS[key] ?? KEYS[key.toLowerCase()];
    if (direction) {
      actions.stepDirection(direction);
      return true;
    }
    const whenUndoKey = () => {
      actions.undo();
      return true;
    };
    const whenEscape = () => {
      Object.assign(state, { checking: null, shedPick: null });
      flow.synchronize();
      return true;
    };
    const isPlaqueKey = (pressedKey: string) =>
      /^[1-3]$/.test(pressedKey) && Number(pressedKey) <= scene.plaques.ids().length;
    const whenPlaqueKey = (pressedKey: string) => {
      plaque(scene.plaques.ids()[Number(pressedKey) - 1]);
      return true;
    };
    return match(key)
      .with("u", "U", "Backspace", whenUndoKey)
      .with("Escape", whenEscape)
      .when(isPlaqueKey, whenPlaqueKey)
      .otherwise(constant(false));
  };

  return { onPointer, onKey };
}
