import { match, P } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import { FLOOR, type RulerPlan } from "./plan";
import { quadrant, regionAt } from "./rules";
import type { Scene } from "./scene";
import { sameTarget, type SessionState, type Target } from "./state";
import type { Actions } from "./actions";
import { valueAt } from "./view-ruler";

export interface InputDeps {
  stage: IsoStage;
  scene: Scene;
  state: SessionState;
  actions: Actions;
  onHover: () => void;
}

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (fn: () => unknown) => () => {
  fn();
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
export function createInput(d: InputDeps) {
  const { stage, scene, state, actions } = d;

  const floorTarget = (p: StagePointer): Target | null => {
    const g = stage.pickGround(p.clientX, p.clientY, 0.1);
    if (!g) return null;
    const l = scene.local(g);
    const u = ((l.x + FLOOR / 2) / FLOOR) * state.claim.m;
    const v = ((l.z + FLOOR / 2) / FLOOR) * state.claim.m;
    if (u < 0 || v < 0 || u > state.claim.m || v > state.claim.m) return null;
    return match(actions.kind())
      .with("lay", () => ({ corner: quadrant(u, v, state.claim.m) }))
      .with("descend", () => ({ region: regionAt(state.claim, state.placed, u, v) }))
      .with("parity", () => ({ floor: true }))
      .otherwise(() => null);
  };

  const targetAt = (p: StagePointer): Target | null => {
    const hit = stage.pick(p.clientX, p.clientY);
    const u = hit?.userData ?? {};
    if (typeof u.plaque === "string") return { plaque: u.plaque };
    if (state.zone === "ruler") {
      if (typeof u.mark === "string") return { mark: u.mark };
      const plan = scene.layer.plan;
      const g = u.beam ? stage.pickGround(p.clientX, p.clientY, 0.42) : null;
      return g && plan?.zone === "ruler" ? { beam: valueAt(plan as RulerPlan, state.lo, state.hi, scene.local(g).x) } : null;
    }
    if (u.panel && actions.kind() === "parity") return { panel: true };
    return floorTarget(p);
  };

  const onPointer = (p: StagePointer) => {
    if (state.done) return;
    const t = targetAt(p);
    match(p.kind)
      .with("move", () => {
        if (sameTarget(t, state.hover) || (!t && !state.hover)) return;
        state.hover = t;
        d.onHover();
      })
      .with("down", () => actions.tap(t))
      .with("up", () => undefined)
      .exhaustive();
  };

  const onKey = (key: string) => {
    if (state.done) return false;
    const digit = /^[1-9]$/.test(key) ? Number(key) : 0;
    return match(key)
      .when(() => digit > 0 && actions.digit(digit), () => true)
      .with(P.union("ArrowLeft", "ArrowUp"), handled(() => actions.cursor(-1)))
      .with(P.union("ArrowRight", "ArrowDown"), handled(() => actions.cursor(1)))
      .with(P.union("Enter", " "), handled(() => actions.tap(state.hover)))
      .with("Escape", handled(() => {
        state.hover = null;
        d.onHover();
      }))
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
