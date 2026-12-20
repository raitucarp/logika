import * as THREE from "three";
import { castArray } from "lodash-es";

const disposeOwnMaterial = (ownMaterial: THREE.Material) => {
  if (ownMaterial.userData.shared) return;
  if ("map" in ownMaterial && ownMaterial.map instanceof THREE.Texture) ownMaterial.map.dispose();
  ownMaterial.dispose();
};
const disposeChild = (child: THREE.Object3D) => {
  if (!(child instanceof THREE.Mesh || child instanceof THREE.Sprite)) return;
  const { geometry, material } = child;
  if (!geometry.userData.shared) geometry.dispose();
  castArray<THREE.Material>(material).forEach(disposeOwnMaterial);
};

/** Detach an object and free its own GPU resources (shared bead resources are kept). */
export function discard(node: THREE.Object3D) {
  node.removeFromParent();
  node.traverse(disposeChild);
}
