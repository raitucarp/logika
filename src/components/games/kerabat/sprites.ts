import * as THREE from "three";
import { makeTextSprite } from "../engine";
import type { TextSpriteOptions } from "../engine/text-sprite";

/** Text-sprite and hit-volume helpers shared by the village pieces. */

/** Base heights of the in-world signs (world units on wide screens). */
export const SIZE = {
  name: 0.45,
  title: 0.4,
  stake: 0.36,
  head: 0.46,
  line: 0.4,
  footer: 0.36,
  gate: 0.38,
  elder: 0.4,
  news: 0.36,
  roof: 0.34,
  plaque: 0.44,
  clash: 0.36,
};

/** Smallest base height on portrait phones, where every sign is also scaled up by `ui`. */
const PHONE_FLOOR = 0.43;

/** Sign height for a text scale: wide screens keep the base, portrait phones lift small signs to a readable floor. */
export const otherText = (base: number, ui: number) => (ui > 1 ? Math.max(base, PHONE_FLOOR) : base) * ui;

/** World width of a sign with this text and height. */
export function textWidth(text: string, size: number) {
  const sprite = makeTextSprite(text, { size, background: "#000" });
  const width = sprite.scale.x;
  sprite.material.map?.dispose();
  sprite.material.dispose();
  return width;
}

/** A label drawn on top of the scene (never hidden behind roofs or figures). */
export function sign(text: string, options: TextSpriteOptions, order = 7) {
  const sprite = makeTextSprite(text, options);
  sprite.material.depthTest = false;
  sprite.renderOrder = order;
  return sprite;
}

export function dropSprite(sprite: THREE.Sprite) {
  sprite.removeFromParent();
  sprite.material.map?.dispose();
  sprite.material.dispose();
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

const HIDDEN = () =>
  new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false });

/** Invisible but raycastable cylinder (the picker skips only `visible = false`); skipped by the framer. */
export function hitVolume(radius: number, height: number) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, 12), HIDDEN());
  mesh.position.y = height / 2;
  mesh.userData.noFrame = true;
  return mesh;
}

/** Invisible raycastable box, base at y = 0. */
export function hitBox(width: number, height: number, depth: number) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), HIDDEN());
  mesh.position.y = height / 2;
  mesh.userData.noFrame = true;
  return mesh;
}
