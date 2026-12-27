import type * as THREE from "three";
import { match, P } from "ts-pattern";
import type { IsometricStage, StagePointer } from "../engine";
import { FLOOR } from "./plan-sizes";
import { quadrant, regionAt } from "./rules";
import type { Scene } from "./scene";
import { type SessionState } from "./state";
import { sameTarget, type Target } from "./state-targets";
import type { Actions } from "./actions";
import { valueAt } from "./view-ruler";
import { constant } from "lodash-es";
import type { GuardedAction } from "../engine/types";

export interface InputDependencies {
  readonly stage: IsometricStage;
  readonly scene: Scene;
  readonly state: SessionState;
  readonly actions: Actions;
  readonly onHover: () => void;
}

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: GuardedAction) => () => {
  action();
  return true;
};

const whenParity = () => ({ floor: true });

/**
 * Maps pointer and keyboard input to the actions. The floor is read from
 * the ground point under the pointer (its quarter for laying, its piece
 * for cutting); plaques, the single panel, marks and the beam are picked.
 * Keys: digits press the plaques in order (or the corners 1–4 while
 * laying), the arrow keys walk a cursor over corners or marks, Enter or
 * space uses it, Escape clears it.
 */
export function createInput(dependencies: InputDependencies) {
  const { stage, scene, state, actions, onHover } = dependencies;

  const floorTarget = ({ clientX, clientY }: StagePointer): Target | null => {
    const point = stage.pickGround(clientX, clientY, 0.1);
    if (!point) return null;
    const otherPoint = scene.local(point);
    const tileX = ((otherPoint.x + FLOOR / 2) / FLOOR) * state.claim.floorSide;
    const tileZ = ((otherPoint.z + FLOOR / 2) / FLOOR) * state.claim.floorSide;
    if (tileX < 0 || tileZ < 0 || tileX > state.claim.floorSide || tileZ > state.claim.floorSide) return null;
    const whenLay = () => ({ corner: quadrant(tileX, tileZ, state.claim.floorSide) });
    const whenDescend = () => ({ region: regionAt(state.claim, state.placed, tileX, tileZ) });
    return match(actions.kind())
      .with("lay", whenLay)
      .with("descend", whenDescend)
      .with("parity", whenParity)
      .otherwise(constant(null));
  };

  const targetFrom = (pointer: StagePointer, hit: THREE.Object3D | null): Target | null => {
    const { clientX, clientY } = pointer;
    const userData = hit?.userData ?? {};
    if (typeof userData.plaque === "string") return { plaque: userData.plaque };
    if (state.zone === "ruler") {
      if (typeof userData.mark === "string") return { mark: userData.mark };
      const { plan } = scene.layer;
      const point = userData.beam ? stage.pickGround(clientX, clientY, 0.42) : null;
      return point && plan?.zone === "ruler"
        ? { beam: valueAt(plan, state.low, state.high, scene.local(point).x) }
        : null;
    }
    if (userData.panel && actions.kind() === "parity") return { panel: true };
    return floorTarget(pointer);
  };

  /** What lies right under the pointer, the floor included; only then, for a finger, a target within reach. */
  const targetAt = (pointer: StagePointer): Target | null => {
    const { clientX, clientY } = pointer;
    const exactTarget = targetFrom(pointer, stage.pickExact(clientX, clientY));
    if (exactTarget) return exactTarget;
    const nearHit = stage.pick(clientX, clientY);
    return nearHit ? targetFrom(pointer, nearHit) : null;
  };

  const onPointer = (pointer: StagePointer) => {
    if (state.isDone) return;
    const target = targetAt(pointer);
    const whenMove = () => {
      if (sameTarget(target, state.hover) || (!target && !state.hover)) return;
      state.hover = target;
      onHover();
    };
    const whenDown = () => actions.tap(target);
    match(pointer.kind).with("move", whenMove).with("down", whenDown).with("up", constant(undefined)).exhaustive();
  };

  const onKey = (key: string) => {
    if (state.isDone) return false;
    const digit = /^[1-9]$/.test(key) ? Number(key) : 0;
    const isDigitHandled = () => digit > 0 && actions.digit(digit);
    const moveToPrevious = () => actions.cursor(-1);
    const moveToNext = () => actions.cursor(1);
    const tapHovered = () => actions.tap(state.hover);
    const clearHover = () => {
      state.hover = null;
      onHover();
    };
    return match(key)
      .when(isDigitHandled, constant(true))
      .with(P.union("ArrowLeft", "ArrowUp"), handled(moveToPrevious))
      .with(P.union("ArrowRight", "ArrowDown"), handled(moveToNext))
      .with(P.union("Enter", " "), handled(tapHovered))
      .with("Escape", handled(clearHover))
      .otherwise(constant(false));
  };

  return { onPointer, onKey };
}
