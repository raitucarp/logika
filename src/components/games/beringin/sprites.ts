import * as THREE from "three";
import { makeTextSprite } from "../engine";
import type { TextSpriteOptions } from "../engine/text-sprite";

/** Sprite and hit-volume helpers shared by the banyan's pieces. */

/** A camera-facing label drawn over the scene (never hidden behind wood or leaves). */
export function label(text: string, options: TextSpriteOptions) {
  const sprite = makeTextSprite(text, options);
  sprite.material.depthTest = false;
  sprite.renderOrder = 7;
  return sprite;
}

const disposeMaterial = (material: THREE.Material) => material.dispose();
const disposeChild = (child: THREE.Object3D) => {
  if (child instanceof THREE.Sprite) {
    child.material.map?.dispose();
    child.material.dispose();
  }
  if (child instanceof THREE.Mesh) {
    child.geometry.dispose();
    const materials: THREE.Material[] = Array.isArray(child.material) ? child.material : [child.material];
    materials.forEach(disposeMaterial);
  }
};

/** Remove an object and free what it owns (sprites, meshes). */
export function dropObject(node: THREE.Object3D) {
  node.removeFromParent();
  node.traverse(disposeChild);
}

/** Invisible but raycastable mesh (the picker skips only `visible = false`); ignored by the framer. */
export function hitMesh(geometry: THREE.BufferGeometry) {
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })
  );
  mesh.userData.noFrame = true;
  return mesh;
}

export const hitBall = (radius: number) => hitMesh(new THREE.SphereGeometry(radius, 10, 8));

export function hitBox(width: number, height: number, depth: number) {
  const mesh = hitMesh(new THREE.BoxGeometry(width, height, depth));
  mesh.position.y = height / 2;
  return mesh;
}
