import { compact } from "lodash-es";
import type * as THREE from "three";

/**
 * Adds every child to `parent`. Unlike `parent.add(...list)`, an empty list is
 * fine: three's `add()` with no argument logs "object not an instance of
 * THREE.Object3D". Missing children (undefined) are skipped the same way.
 */
export function addAll<Value extends THREE.Object3D>(
  parent: Value,
  ...children: (THREE.Object3D | undefined | null)[]
): Value {
  const presentChildren = compact(children);
  const addParent = (child: THREE.Object3D) => parent.add(child);
  presentChildren.forEach(addParent);
  return parent;
}
