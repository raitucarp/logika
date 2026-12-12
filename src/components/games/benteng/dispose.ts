import * as THREE from "three";
import { castArray } from "lodash-es";

/** Detach an object and free its own GPU resources (shared bead resources are kept). */
export function discard(obj: THREE.Object3D) {
  obj.removeFromParent();
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry && !mesh.geometry.userData.shared) mesh.geometry.dispose();
    castArray(mesh.material ?? []).forEach((m) => {
      if (m.userData.shared) return;
      (m as THREE.SpriteMaterial).map?.dispose();
      m.dispose();
    });
  });
}
