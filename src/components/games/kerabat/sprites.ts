import * as THREE from "three";
import { makeTextSprite } from "../engine";
import type { TextSpriteOptions } from "../engine/meshes";

/** Text-sprite and hit-volume helpers shared by the village pieces. */

/** A label drawn on top of the scene (never hidden behind roofs or figures). */
export function sign(text: string, opts: TextSpriteOptions, order = 7) {
  const s = makeTextSprite(text, opts);
  s.material.depthTest = false;
  s.renderOrder = order;
  return s;
}

export function dropSprite(sprite: THREE.Sprite) {
  sprite.removeFromParent();
  sprite.material.map?.dispose();
  sprite.material.dispose();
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

const HIDDEN = () => new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false });

/** Invisible but raycastable cylinder (the picker skips only `visible = false`); skipped by the framer. */
export function hitVolume(radius: number, height: number) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, 12), HIDDEN());
  mesh.position.y = height / 2;
  mesh.userData.noFrame = true;
  return mesh;
}

/** Invisible raycastable box, base at y = 0. */
export function hitBox(w: number, h: number, d: number) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), HIDDEN());
  mesh.position.y = h / 2;
  mesh.userData.noFrame = true;
  return mesh;
}
