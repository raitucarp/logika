import * as THREE from "three";
import { castArray } from "lodash-es";
import { makeBlock, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { arrangeItems } from "./items";
import type { Crate } from "./types";

export const CRATE_H = 0.46;

/** Wooden crate (peti) with its elements standing on the lid in the written order. */
export function makeCrate(id: number, items: string[], palette: GamePalette): Crate {
  const group = pickable(new THREE.Group(), { role: "crate", id });
  const box = makeBlock(0.9, CRATE_H, 0.9, { color: "#b9824b", halftone: 0.38 }, 0.05);
  const bandA = makeBlock(0.94, 0.07, 0.94, { color: "#6e4a2c", halftone: 0.3 }, 0.03);
  bandA.position.y = 0.08;
  const bandB = makeBlock(0.94, 0.07, 0.94, { color: "#6e4a2c", halftone: 0.3 }, 0.03);
  bandB.position.y = CRATE_H - 0.14;
  const lid = arrangeItems(items, palette);
  lid.position.y = CRATE_H + 0.03;
  group.add(box, bandA, bandB, lid);
  return { id, items, group, x: 0, busy: false };
}

/** Free GPU resources of an object that leaves the scene before the level ends. */
export function disposeObject(obj: THREE.Object3D) {
  obj.removeFromParent();
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    // Sprites share one geometry across the whole scene: keep it.
    if (!(child instanceof THREE.Sprite)) mesh.geometry?.dispose();
    castArray(mesh.material ?? []).forEach((material) => {
      (material as THREE.MeshBasicMaterial).map?.dispose();
      material.dispose();
    });
  });
}
