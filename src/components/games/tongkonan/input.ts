import { match, P } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import { FLOOR } from "./plan";
import { quadrant, regionAt } from "./rules";
import type { Scene } from "./scene";
import { sameTarget, type SessionState, type Target } from "./state";
import type { Actions } from "./actions";
import { valueAt } from "./view-ruler";

export interface InputDeps {
  readonly stage: IsoStage;
  readonly scene: Scene;
  readonly state: SessionState;
  readonly actions: Actions;
  readonly onHover: () => void;
}

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: () => unknown) => () => {
  action();
  return true;
};

/**
 * Maps pointer and keyboard input to the actions. The floor is read from
 * the ground point under the pointer (its quarter for laying, its piece
 * for cutting); plaques, the single panel, marks and the beam are picked.
 * Keys: digits press the plaques in order (or the corners 1–4 while
 * laying), the arrow keys walk a cursor over corners or marks, Enter or
 * space uses it, Escape clears it.
 */
export function createInput(deps: InputDeps) {
  const { stage, scene, state, actions, onHover } = deps;

  const floorTarget = ({ clientX, clientY }: StagePointer): Target | null => {
    const point = stage.pickGround(clientX, clientY, 0.1);
    if (!point) return null;
    const otherPoint = scene.local(point);
    const u = ((otherPoint.x + FLOOR / 2) / FLOOR) * state.claim.m;
    const v = ((otherPoint.z + FLOOR / 2) / FLOOR) * state.claim.m;
    if (u < 0 || v < 0 || u > state.claim.m || v > state.claim.m) return null;
    return match(actions.kind())
      .with("lay", () => ({ corner: quadrant(u, v, state.claim.m) }))
      .with("descend", () => ({ region: regionAt(state.claim, state.placed, u, v) }))
      .with("parity", () => ({ floor: true }))
      .otherwise(() => null);
  };

  const targetAt = (pointer: StagePointer): Target | null => {
    const { clientX, clientY } = pointer;
    const hit = stage.pick(clientX, clientY);
    const userData = hit?.userData ?? {};
    if (typeof userData.plaque === "string") return { plaque: userData.plaque };
    if (state.zone === "ruler") {
      if (typeof userData.mark === "string") return { mark: userData.mark };
      const { plan } = scene.layer;
      const point = userData.beam ? stage.pickGround(clientX, clientY, 0.42) : null;
      return point && plan?.zone === "ruler" ? { beam: valueAt(plan, state.lo, state.hi, scene.local(point).x) } : null;
    }
    if (userData.panel && actions.kind() === "parity") return { panel: true };
    return floorTarget(pointer);
  };

  const onPointer = (pointer: StagePointer) => {
    if (state.isDone) return;
    const target = targetAt(pointer);
    match(pointer.kind)
      .with("move", () => {
        if (sameTarget(target, state.hover) || (!target && !state.hover)) return;
        state.hover = target;
        onHover();
      })
      .with("down", () => actions.tap(target))
      .with("up", () => undefined)
      .exhaustive();
  };

  const onKey = (key: string) => {
    if (state.isDone) return false;
    const digit = /^[1-9]$/.test(key) ? Number(key) : 0;
    return match(key)
      .when(() => digit > 0 && actions.digit(digit), () => true)
      .with(P.union("ArrowLeft", "ArrowUp"), handled(() => actions.cursor(-1)))
      .with(P.union("ArrowRight", "ArrowDown"), handled(() => actions.cursor(1)))
      .with(P.union("Enter", " "), handled(() => actions.tap(state.hover)))
      .with("Escape", handled(() => {
        state.hover = null;
        onHover();
      }))
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
