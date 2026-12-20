import * as THREE from "three";
import { makeTextSprite } from "../engine";
import type { TextSpriteOptions } from "../engine/text-sprite";

/** Text-sprite helpers: re-wording a sprite in place and disposing it. */

export const textSprite = (text: string, options: TextSpriteOptions) => {
  const sprite = makeTextSprite(text, options);
  sprite.userData.base = sprite.scale.clone();
  return sprite;
};

/** Replace a sprite's text (and look) while keeping its place and its growth over the base size. */
export function retext(sprite: THREE.Sprite, text: string, options: TextSpriteOptions) {
  const { userData, scale } = sprite;
  const fresh = makeTextSprite(text, options);
  const base: THREE.Vector3 | undefined = userData.base;
  const grow = base ? scale.y / base.y : 1;
  sprite.material.map?.dispose();
  sprite.material.dispose();
  sprite.material = fresh.material;
  scale.copy(fresh.scale).multiplyScalar(grow);
  userData.base = fresh.scale.clone();
}

export function dropSprite(sprite: THREE.Sprite) {
  sprite.removeFromParent();
  sprite.material.map?.dispose();
  sprite.material.dispose();
}

const disposeMaterial = (material: THREE.Material) => material.dispose();
const disposeNode = (child: THREE.Object3D) => {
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
  node.traverse(disposeNode);
}
