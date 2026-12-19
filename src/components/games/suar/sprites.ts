import * as THREE from "three";
import { makeTextSprite } from "../engine";
import type { TextSpriteOptions } from "../engine/text-sprite";

/** Sprite and hit-volume helpers shared by the lighthouse pieces. */

/** A camera-facing label drawn over the scene (never hidden behind wood or water). */
export function label(text: string, opts: TextSpriteOptions) {
  const s = makeTextSprite(text, opts);
  s.material.depthTest = false;
  s.renderOrder = 7;
  s.userData.base = s.scale.clone();
  return s;
}

const widths = new Map<string, number>();

/** Width of a label of world size `size` (measured once, then remembered). */
export function measure(text: string, size: number) {
  const key = `${size}|${text}`;
  const known = widths.get(key);
  if (known !== undefined) return known;
  const s = makeTextSprite(text, { size });
  s.material.map?.dispose();
  s.material.dispose();
  widths.set(key, s.scale.x);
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
  sprite.userData.base = fresh.scale.clone();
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

/** Invisible but raycastable box (the picker skips only `visible = false`). */
export function hitBox(w: number, h: number, d: number) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })
  );
  mesh.position.y = h / 2;
  mesh.userData.noFrame = true;
  return mesh;
}
