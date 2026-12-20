import * as THREE from "three";
import { mesh } from "./partial-function-beacon-props";

/** A tall wall and a high eave, so the turn badges over the doors stay in sight under the roof. */
export const WALL_HEIGHT = 1.2;

/** Height of the gallery railing: low, so it never covers the doors. */
export const RAIL_HEIGHT = 0.15;

interface First {
  readonly y: number;
  readonly z: number;
}

/** A slab between two (y, z) points, running the whole length of the house. */
export function slab(length: number, material: THREE.Material, first: First, second: First, thick: number) {
  const otherLength = Math.hypot(second.y - first.y, second.z - first.z);
  const otherMesh = mesh(
    new THREE.BoxGeometry(length, thick, otherLength),
    material,
    0,
    (first.y + second.y) / 2,
    (first.z + second.z) / 2
  );
  otherMesh.rotation.x = Math.atan2(first.y - second.y, second.z - first.z);
  return otherMesh;
}
