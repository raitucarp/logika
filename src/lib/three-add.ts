import type * as THREE from "three";

/**
 * Adds every child to `parent`. Unlike `parent.add(...list)`, an empty list is
 * fine: three's `add()` with no argument logs "object not an instance of
 * THREE.Object3D". Missing children (undefined) are skipped the same way.
 */
export function addAll<T extends THREE.Object3D>(parent: T, ...children: (THREE.Object3D | undefined | null)[]): T {
  children.forEach((child) => child && parent.add(child));
  return parent;
}
