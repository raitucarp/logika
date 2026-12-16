import * as THREE from "three";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Actions } from "./actions";
import type { Flow } from "./flow";
import type { Scene } from "./scene";
import { sameTarget, type SessionState, type Target } from "./state";

/** Is the object and every ancestor visible? (The picker only checks the hit mesh itself.) */
const shownChain = (o: THREE.Object3D | null): boolean => !o || (o.visible && shownChain(o.parent));

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (fn: () => unknown) => () => {
  fn();
  return true;
};

/**
 * Maps pointer and keyboard input to the actions. Clicks: a crate fills the
 * next slot, a filled slot empties, a plank does its job. Keys: digits 1–9
 * press the planks in order, Escape and Backspace empty the slots.
 */
export function createInput(stage: IsoStage, state: SessionState, flow: Flow, scene: Scene, actions: Actions, onHover: () => void) {
  const targetAt = (p: StagePointer): Target | null => {
    const hit = stage.pick(p.clientX, p.clientY);
    if (!hit || !shownChain(hit)) return null;
    const u = hit.userData;
    return typeof u.cargo === "number" || typeof u.slot === "number" || typeof u.plaque === "string" ? { cargo: u.cargo, slot: u.slot, plaque: u.plaque } : null;
  };

  const plaque = (id: string) =>
    match(id)
      .with("look", () => actions.look())
      .with("accuse", () => actions.accuse())
      .otherwise(() => actions.card(Number(id.slice(5))));

  const tap = (t: Target | null) => {
    if (!t) return;
    if (t.plaque) return plaque(t.plaque);
    if (t.cargo !== undefined) return actions.pickCargo(t.cargo);
    if (t.slot !== undefined) return state.slots[t.slot] === null ? flow.sync() : actions.clearSlot(t.slot);
  };

  const onPointer = (p: StagePointer) => {
    if (state.done) return;
    const t = targetAt(p);
    match(p.kind)
      .with("move", () => {
        if (sameTarget(t, state.hover) || (!t && !state.hover)) return;
        state.hover = t;
        onHover();
      })
      .with("down", () => tap(t))
      .with("up", () => undefined)
      .exhaustive();
  };

  const ids = () => map(scene.layer.plaques?.plaques ?? [], "id");

  const onKey = (key: string) => {
    if (state.done) return false;
    return match(key)
      .when((k) => /^[1-9]$/.test(k) && Number(k) <= ids().length, (k) => handled(() => plaque(ids()[Number(k) - 1]))())
      .with("Escape", "Backspace", handled(() => actions.clearAll()))
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
