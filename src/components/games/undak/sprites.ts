import * as THREE from "three";
import { makeTextSprite } from "../engine";
import type { TextSpriteOptions } from "../engine/text-sprite";

/** Sprite and hit-volume helpers shared by the punden's pieces. */

/** A camera-facing label drawn over the scene (never hidden behind stone). */
export function label(text: string, options: TextSpriteOptions) {
  const sprite = makeTextSprite(text, options);
  sprite.material.depthTest = false;
  sprite.renderOrder = 7;
  return sprite;
}

/** World width of a label of size 1 (the text sprite's own canvas formula: 64 px glyphs on a 96 px tall card). */
export function textWidth(text: string) {
  const context = document.createElement("canvas").getContext("2d");
  if (context) context.font = "700 64px 'Plus Jakarta Sans', system-ui, sans-serif";
  const width = context ? context.measureText(text).width : 64 * text.length * 0.6;
  return Math.ceil(width + 64 * 0.9) / 96;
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

/** Invisible but raycastable box (the picker skips only `visible = false`); ignored by the framer. */
export function hitBox(width: number, height: number, depth: number) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })
  );
  mesh.position.y = height / 2;
  mesh.userData.noFrame = true;
  return mesh;
}
