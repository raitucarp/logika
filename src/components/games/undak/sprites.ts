import * as THREE from "three";
import { makeTextSprite } from "../engine";
import type { TextSpriteOptions } from "../engine/text-sprite";

/** Sprite and hit-volume helpers shared by the punden's pieces. */

/** A camera-facing label drawn over the scene (never hidden behind stone). */
export function label(text: string, opts: TextSpriteOptions) {
  const s = makeTextSprite(text, opts);
  s.material.depthTest = false;
  s.renderOrder = 7;
  return s;
}

/** World width of a label of size 1 (the text sprite's own canvas formula: 64 px glyphs on a 96 px tall card). */
export function textWidth(text: string) {
  const ctx = document.createElement("canvas").getContext("2d");
  if (ctx) ctx.font = "700 64px 'Plus Jakarta Sans', system-ui, sans-serif";
  const w = ctx ? ctx.measureText(text).width : 64 * text.length * 0.6;
  return Math.ceil(w + 64 * 0.9) / 96;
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
