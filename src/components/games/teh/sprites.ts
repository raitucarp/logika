import * as THREE from "three";
import { makeTextSprite } from "../engine";
import type { TextSpriteOptions } from "../engine/text-sprite";

/** Sprite helpers shared by the pieces of the garden. */

/** A camera-facing label drawn over the scene (never hidden behind a bush). */
export function label(text: string, opts: TextSpriteOptions) {
  const s = makeTextSprite(text, opts);
  s.material.depthTest = false;
  s.renderOrder = 7;
  return s;
}

/** Width of a label at size `size` (measured, then freed). */
export function measure(text: string, size: number) {
  const s = makeTextSprite(text, { size });
  s.material.map?.dispose();
  s.material.dispose();
  return s.scale.x;
}

/** Replace a sprite's text (and look) while keeping its place in the scene. */
export function retext(sprite: THREE.Sprite, text: string, opts: TextSpriteOptions) {
  const fresh = makeTextSprite(text, opts);
  sprite.material.map?.dispose();
  sprite.material.dispose();
  sprite.material = fresh.material;
  sprite.material.depthTest = false;
  sprite.scale.copy(fresh.scale);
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
