import * as THREE from "three";
import { makeTextSprite } from "../engine";
import type { TextSpriteOptions } from "../engine/text-sprite";

/** Sprite and hit-volume helpers shared by the mill's pieces. */

/** A camera-facing label drawn over the scene (never hidden behind wood or water). */
export function label(text: string, options: TextSpriteOptions) {
  const sprite = makeTextSprite(text, options);
  sprite.material.depthTest = false;
  sprite.renderOrder = 7;
  sprite.userData.base = sprite.scale.clone();
  return sprite;
}

const widths = new Map<string, number>();

/** Width of a label of world size `size` (measured once, then remembered). */
export function measure(text: string, size: number) {
  const key = `${size}|${text}`;
  const known = widths.get(key);
  if (known !== undefined) return known;
  const sprite = makeTextSprite(text, { size });
  sprite.material.map?.dispose();
  sprite.material.dispose();
  widths.set(key, sprite.scale.x);
  return sprite.scale.x;
}

/** Replace a sprite's text (and look) while keeping its place in the scene. */
export function retext(sprite: THREE.Sprite, text: string, options: TextSpriteOptions) {
  const { scale, userData } = sprite;
  const fresh = makeTextSprite(text, options);
  sprite.material.map?.dispose();
  sprite.material.dispose();
  sprite.material = fresh.material;
  sprite.material.depthTest = false;
  scale.copy(fresh.scale);
  userData.base = fresh.scale.clone();
}

const disposeMaterial = (material: THREE.Material) => material.dispose();
const disposeSpriteOrMesh = (child: THREE.Object3D) => {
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
  node.traverse(disposeSpriteOrMesh);
}

/** Invisible but raycastable box (the picker skips only `visible = false`). */
export function hitBox(width: number, height: number, depth: number) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })
  );
  mesh.position.y = height / 2;
  mesh.userData.noFrame = true;
  return mesh;
}
