import * as THREE from "three";
import type { GuardedAction } from "../engine/types";

/** Is the object and every ancestor visible? (The picker only checks the hit mesh itself.) */
export const shownChain = (node: THREE.Object3D | null): boolean => !node || (node.visible && shownChain(node.parent));

/** Runs a key action and reports the key as handled (so the page does not scroll). */
export const handled = (action: GuardedAction) => {
  action();
  return true;
};
