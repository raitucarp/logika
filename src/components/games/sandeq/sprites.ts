import * as THREE from "three";
import { makeTextSprite } from "../engine";
import type { TextSpriteOptions } from "../engine/text-sprite";

/** Sprite, measuring and hit-volume helpers shared by the pieces of the beach. */

/** A camera-facing label drawn over the scene (never hidden behind a hull or a sail). */
export function label(text: string, opts: TextSpriteOptions) {
  const s = makeTextSprite(text, opts);
  s.material.depthTest = false;
  s.renderOrder = 7;
  s.userData.base = s.scale.clone();
  return s;
}

const FONT_PX = 64;
const ruler = { ctx: null as CanvasRenderingContext2D | null };

/**
 * Width of a label of height `size` (world units), computed the way
 * `makeTextSprite` sizes its canvas, without building a texture.
 */
export function measure(text: string, size: number) {
  ruler.ctx = ruler.ctx ?? document.createElement("canvas").getContext("2d");
  const ctx = ruler.ctx;
  if (ctx) ctx.font = `700 ${FONT_PX}px 'Plus Jakarta Sans', system-ui, sans-serif`;
  const textWidth = ctx ? ctx.measureText(text).width : FONT_PX * text.length * 0.6;
  return (size * Math.ceil(textWidth + FONT_PX * 0.9)) / Math.ceil(FONT_PX * 1.5);
}

/** Replace a sprite's text (and look) while keeping its place and scale factor. */
export function retext(sprite: THREE.Sprite, text: string, opts: TextSpriteOptions) {
  const fresh = makeTextSprite(text, opts);
  sprite.material.map?.dispose();
  sprite.material.dispose();
  sprite.material = fresh.material;
  sprite.material.depthTest = false;
  sprite.userData.base = fresh.scale.clone();
  sprite.scale.copy(fresh.scale).multiplyScalar(typeof sprite.userData.k === "number" ? sprite.userData.k : 1);
}

/** A label at text scale `k` that remembers it (for `retext`). */
export function scaledLabel(text: string, opts: TextSpriteOptions, k: number) {
  const s = label(text, opts);
  s.userData.k = k;
  s.scale.multiplyScalar(k);
  return s;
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
  return mesh;
}
