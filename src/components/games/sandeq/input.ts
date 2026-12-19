import * as THREE from "three";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Actions } from "./actions";
import type { Flow } from "./flow";
import type { Scene } from "./scene";
import { sameTarget, type SessionState, type Target } from "./state";

/** Is the object and every ancestor visible? (The picker only checks the hit mesh itself.) */
const shownChain = (node: THREE.Object3D | null): boolean => !node || (node.visible && shownChain(node.parent));

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: () => unknown) => () => {
  action();
  return true;
};

/**
 * Maps pointer and keyboard input to the actions. Clicks: a crate fills the
 * next slot, a filled slot empties, a plank does its job. Keys: digits 1–9
 * press the planks in order, Escape and Backspace empty the slots.
 */
export function createInput(stage: IsoStage, state: SessionState, flow: Flow, scene: Scene, actions: Actions, onHover: () => void) {
  const { accuse, card, pickCargo, clearSlot, clearAll } = actions;
  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const hit = stage.pick(clientX, clientY);
    if (!hit || !shownChain(hit)) return null;
    const { userData } = hit;
    return typeof userData.cargo === "number" || typeof userData.slot === "number" || typeof userData.plaque === "string" ? { cargo: userData.cargo, slot: userData.slot, plaque: userData.plaque } : null;
  };

  const plaque = (id: string) =>
    match(id)
      .with("look", () => actions.look())
      .with("accuse", () => accuse())
      .otherwise(() => card(Number(id.slice(5))));

  const tap = (target: Target | null) => {
    if (!target) return;
    if (target.plaque) return plaque(target.plaque);
    if (target.cargo !== undefined) return pickCargo(target.cargo);
    if (target.slot !== undefined) return state.slots[target.slot] === null ? flow.sync() : clearSlot(target.slot);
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
      .with("down", () => tap(target))
      .with("up", () => undefined)
      .exhaustive();
  };

  const ids = () => map(scene.layer.plaques?.plaques ?? [], "id");

  const onKey = (key: string) => {
    if (state.isDone) return false;
    return match(key)
      .when((pressedKey) => /^[1-9]$/.test(pressedKey) && Number(pressedKey) <= ids().length, (pressedKey) => handled(() => plaque(ids()[Number(pressedKey) - 1]))())
      .with("Escape", "Backspace", handled(() => clearAll()))
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
