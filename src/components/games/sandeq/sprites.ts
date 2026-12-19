import * as THREE from "three";
import { makeTextSprite } from "../engine";
import type { TextSpriteOptions } from "../engine/text-sprite";

/** Sprite, measuring and hit-volume helpers shared by the pieces of the beach. */

/** A camera-facing label drawn over the scene (never hidden behind a hull or a sail). */
export function label(text: string, opts: TextSpriteOptions) {
  const sprite = makeTextSprite(text, opts);
  sprite.material.depthTest = false;
  sprite.renderOrder = 7;
  sprite.userData.base = sprite.scale.clone();
  return sprite;
}

const FONT_PX = 64;
interface RulerState {
  ctx: CanvasRenderingContext2D | null;
}

const ruler: RulerState = { ctx: null };

/**
 * Width of a label of height `size` (world units), computed the way
 * `makeTextSprite` sizes its canvas, without building a texture.
 */
export function measure(text: string, size: number) {
  ruler.ctx = ruler.ctx ?? document.createElement("canvas").getContext("2d");
  const context = ruler.ctx;
  if (context) context.font = `700 ${FONT_PX}px 'Plus Jakarta Sans', system-ui, sans-serif`;
  const textWidth = context ? context.measureText(text).width : FONT_PX * text.length * 0.6;
  return (size * Math.ceil(textWidth + FONT_PX * 0.9)) / Math.ceil(FONT_PX * 1.5);
}

/** Replace a sprite's text (and look) while keeping its place and scale factor. */
export function retext(sprite: THREE.Sprite, text: string, opts: TextSpriteOptions) {
  const { userData, scale } = sprite;
  const fresh = makeTextSprite(text, opts);
  sprite.material.map?.dispose();
  sprite.material.dispose();
  sprite.material = fresh.material;
  sprite.material.depthTest = false;
  userData.base = fresh.scale.clone();
  scale.copy(fresh.scale).multiplyScalar(typeof userData.k === "number" ? userData.k : 1);
}

/** A label at text scale `k` that remembers it (for `retext`). */
export function scaledLabel(text: string, opts: TextSpriteOptions, k: number) {
  const sprite = label(text, opts);
  sprite.userData.k = k;
  sprite.scale.multiplyScalar(k);
  return sprite;
}

/** Remove an object and free what it owns (sprites, meshes). */
export function dropObject(node: THREE.Object3D) {
  node.removeFromParent();
  node.traverse((child) => {
    if (child instanceof THREE.Sprite) {
      child.material.map?.dispose();
      child.material.dispose();
    }
    if (child instanceof THREE.Mesh) {
      child.geometry.dispose();
      const mats: THREE.Material[] = Array.isArray(child.material) ? child.material : [child.material];
      mats.forEach((material) => material.dispose());
    }
  });
}

/** Invisible but raycastable box (the picker skips only `visible = false`). */
export function hitBox(width: number, height: number, depth: number) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })
  );
  mesh.position.y = height / 2;
  return mesh;
}
