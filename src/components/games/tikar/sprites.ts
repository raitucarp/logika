import * as THREE from "three";
import { makeTextSprite } from "../engine";
import type { TextSpriteOptions } from "../engine/text-sprite";

/** Text-sprite helpers: re-wording a sprite in place and disposing it. */

export const textSprite = (text: string, opts: TextSpriteOptions) => {
  const sprite = makeTextSprite(text, opts);
  sprite.userData.base = sprite.scale.clone();
  return sprite;
};

/** Replace a sprite's text (and look) while keeping its place in the scene. */
export function retext(sprite: THREE.Sprite, text: string, opts: TextSpriteOptions) {
  const { scale, userData } = sprite;
  const fresh = makeTextSprite(text, opts);
  sprite.material.map?.dispose();
  sprite.material.dispose();
  sprite.material = fresh.material;
  scale.copy(fresh.scale);
  userData.base = fresh.scale.clone();
}

export function dropSprite(sprite: THREE.Sprite) {
  sprite.removeFromParent();
  sprite.material.map?.dispose();
  sprite.material.dispose();
}

/** Remove an object and free what it owns (sprites, meshes). */
export function dropObject(node: THREE.Object3D) {
  node.removeFromParent();
  node.traverse((child) => {
    if (child instanceof THREE.Sprite) {
      child.material.map?.dispose();
      child.material.dispose();
    }
    if (child instanceof THREE.Mesh) {
      child.geometry.dispose();
      const mats: THREE.Material[] = Array.isArray(child.material) ? child.material : [child.material];
      mats.forEach((material) => material.dispose());
    }
  });
}
