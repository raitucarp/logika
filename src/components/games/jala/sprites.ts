import * as THREE from "three";
import { makeTextSprite } from "../engine";
import type { TextSpriteOptions } from "../engine/text-sprite";

/** Text-sprite helpers: re-wording a sprite in place and disposing it. */

export const textSprite = (text: string, opts: TextSpriteOptions) => {
  const s = makeTextSprite(text, opts);
  s.userData.base = s.scale.clone();
  return s;
};

/** Replace a sprite's text (and look) while keeping its place and its growth over the base size. */
export function retext(sprite: THREE.Sprite, text: string, opts: TextSpriteOptions) {
  const fresh = makeTextSprite(text, opts);
  const base = sprite.userData.base as THREE.Vector3 | undefined;
  const grow = base ? sprite.scale.y / base.y : 1;
  sprite.material.map?.dispose();
  sprite.material.dispose();
  sprite.material = fresh.material;
  sprite.scale.copy(fresh.scale).multiplyScalar(grow);
  sprite.userData.base = fresh.scale.clone();
}

export function dropSprite(sprite: THREE.Sprite) {
  sprite.removeFromParent();
  sprite.material.map?.dispose();
  sprite.material.dispose();
}

/** Remove an object and free what it owns (sprites, meshes). */
export function dropObject(obj: THREE.Object3D) {
  obj.removeFromParent();
  obj.traverse((child) => {
    if (child instanceof THREE.Sprite) {
      child.material.map?.dispose();
      child.material.dispose();
    }
    if (child instanceof THREE.Mesh) {
      child.geometry.dispose();
      const mats: THREE.Material[] = Array.isArray(child.material) ? child.material : [child.material];
      mats.forEach((m) => m.dispose());
    }
  });
}
