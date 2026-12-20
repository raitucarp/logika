import * as THREE from "three";
import { constant, map } from "lodash-es";
import { match } from "ts-pattern";
import type { IsometricStage, StagePointer } from "../engine";
import type { Actions } from "./actions";
import type { Flow } from "./flow";
import type { Scene } from "./scene";
import { sameTarget, type SessionState, type Target } from "./state";
import type { GuardedAction } from "../engine/types";

/** Is the object and every ancestor visible? (The picker only checks the hit mesh itself.) */
const shownChain = (node: THREE.Object3D | null): boolean => !node || (node.visible && shownChain(node.parent));

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: GuardedAction) => () => {
  action();
  return true;
};

/**
 * Maps pointer and keyboard input to the actions. Clicks: a crate fills the
 * next slot, a filled slot empties, a plank does its job. Keys: digits 1–9
 * press the planks in order, Escape and Backspace empty the slots.
 */
export function createInput(
  stage: IsometricStage,
  state: SessionState,
  flow: Flow,
  scene: Scene,
  actions: Actions,
  onHover: VoidFunction
) {
  const { accuse, card, pickCargo, clearSlot, clearAll } = actions;
  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const hit = stage.pick(clientX, clientY);
    if (!hit || !shownChain(hit)) return null;
    const { userData } = hit;
    return typeof userData.cargo === "number" ||
      typeof userData.slot === "number" ||
      typeof userData.plaque === "string"
      ? { cargo: userData.cargo, slot: userData.slot, plaque: userData.plaque }
      : null;
  };

  const plaque = (id: string) => {
    const whenLook = () => actions.look();
    const whenAccuse = () => accuse();
    const otherwiseCard = () => card(Number(id.slice(5)));
    return match(id).with("look", whenLook).with("accuse", whenAccuse).otherwise(otherwiseCard);
  };

  const tap = (target: Target | null) => {
    if (!target) return;
    if (target.plaque) return plaque(target.plaque);
    if (target.cargo !== undefined) return pickCargo(target.cargo);
    if (target.slot !== undefined)
      return state.slots[target.slot] === null ? flow.synchronize() : clearSlot(target.slot);
  };

  const onPointer = (pointer: StagePointer) => {
    if (state.isDone) return;
    const target = targetAt(pointer);
    const whenMove = () => {
      if (sameTarget(target, state.hover) || (!target && !state.hover)) return;
      state.hover = target;
      onHover();
    };
    const whenDown = () => tap(target);
    match(pointer.kind).with("move", whenMove).with("down", whenDown).with("up", constant(undefined)).exhaustive();
  };

  const ids = () => map(scene.layer.plaques?.plaques ?? [], "id");

  const onKey = (key: string) => {
    if (state.isDone) return false;
    const isPlaqueKey = (pressedKey: string) => /^[1-9]$/.test(pressedKey) && Number(pressedKey) <= ids().length;
    const whenPlaqueKey = (pressedKey: string) => {
      const pressNumberedPlaque = () => plaque(ids()[Number(pressedKey) - 1]);
      return handled(pressNumberedPlaque)();
    };
    const clearSlots = () => clearAll();
    return match(key)
      .when(isPlaqueKey, whenPlaqueKey)
      .with("Escape", "Backspace", handled(clearSlots))
      .otherwise(constant(false));
  };

  return { onPointer, onKey };
}
