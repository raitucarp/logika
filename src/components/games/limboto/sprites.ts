import * as THREE from "three";
import { makeTextSprite } from "../engine";
import type { TextSpriteOptions } from "../engine/text-sprite";

/** Sprite and hit-volume helpers shared by the pieces of the lake. */

/** A camera-facing label drawn over the scene (never hidden behind a post or the water). */
export function label(text: string, opts: TextSpriteOptions) {
  const s = makeTextSprite(text, opts);
  s.material.depthTest = false;
  s.renderOrder = 7;
  s.userData.base = s.scale.clone();
  return s;
}

/** Width of a label at text scale 1 (measured, then freed). */
export function measure(text: string, size: number) {
  const s = makeTextSprite(text, { size });
  s.material.map?.dispose();
  s.material.dispose();
  return s.scale.x;
}

/** Sizes every label under `obj` to `k` times its own size (portrait phones read larger text). */
export function scaleText(obj: THREE.Object3D, k: number) {
  obj.traverse((o) => {
    if (!(o instanceof THREE.Sprite) || !(o.userData.base instanceof THREE.Vector3)) return;
    o.userData.k = k;
    o.scale.copy(o.userData.base).multiplyScalar(k);
  });
}

/** Replace a sprite's text (and look) while keeping its place in the scene. */
export function retext(sprite: THREE.Sprite, text: string, opts: TextSpriteOptions) {
  const fresh = makeTextSprite(text, opts);
  sprite.material.map?.dispose();
  sprite.material.dispose();
  sprite.material = fresh.material;
  sprite.material.depthTest = false;
  sprite.userData.base = fresh.scale.clone();
  sprite.scale.copy(fresh.scale).multiplyScalar(typeof sprite.userData.k === "number" ? sprite.userData.k : 1);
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

/** Invisible but raycastable box (the picker skips only `visible = false`); ignored by the framer. */
export function hitBox(w: number, h: number, d: number) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })
  );
  mesh.position.y = h / 2;
  mesh.userData.noFrame = true;
  return mesh;
}
