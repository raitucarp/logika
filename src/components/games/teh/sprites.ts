import * as THREE from "three";
import { makeTextSprite } from "../engine";
import type { TextSpriteOptions } from "../engine/text-sprite";

/** Sprite helpers shared by the pieces of the garden. */

/** A camera-facing label drawn over the scene (never hidden behind a bush). */
export function label(text: string, options: TextSpriteOptions) {
  const sprite = makeTextSprite(text, options);
  sprite.material.depthTest = false;
  sprite.renderOrder = 7;
  return sprite;
}

/** Width of a label at size `size` (measured, then freed). */
export function measure(text: string, size: number) {
  const sprite = makeTextSprite(text, { size });
  sprite.material.map?.dispose();
  sprite.material.dispose();
  return sprite.scale.x;
}

/** Replace a sprite's text (and look) while keeping its place in the scene. */
export function retext(sprite: THREE.Sprite, text: string, options: TextSpriteOptions) {
  const fresh = makeTextSprite(text, options);
  sprite.material.map?.dispose();
  sprite.material.dispose();
  sprite.material = fresh.material;
  sprite.material.depthTest = false;
  sprite.scale.copy(fresh.scale);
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
