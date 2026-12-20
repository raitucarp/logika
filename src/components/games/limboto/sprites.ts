import * as THREE from "three";
import { makeTextSprite } from "../engine";
import type { TextSpriteOptions } from "../engine/text-sprite";

/** Sprite and hit-volume helpers shared by the pieces of the lake. */

/** A camera-facing label drawn over the scene (never hidden behind a post or the water). */
export function label(text: string, options: TextSpriteOptions) {
  const sprite = makeTextSprite(text, options);
  sprite.material.depthTest = false;
  sprite.renderOrder = 7;
  sprite.userData.base = sprite.scale.clone();
  return sprite;
}

/** Width of a label at text scale 1 (measured, then freed). */
export function measure(text: string, size: number) {
  const sprite = makeTextSprite(text, { size });
  sprite.material.map?.dispose();
  sprite.material.dispose();
  return sprite.scale.x;
}

/** Sizes every label under `obj` to `k` times its own size (portrait phones read larger text). */
export function scaleText(node: THREE.Object3D, textScale: number) {
  const scaleLabelSprite = (otherNode: THREE.Object3D) => {
    const { userData, scale } = otherNode;
    if (!(otherNode instanceof THREE.Sprite) || !(userData.base instanceof THREE.Vector3)) return;
    userData.k = textScale;
    scale.copy(userData.base).multiplyScalar(textScale);
  };
  node.traverse(scaleLabelSprite);
}

/** Replace a sprite's text (and look) while keeping its place in the scene. */
export function retext(sprite: THREE.Sprite, text: string, options: TextSpriteOptions) {
  const { userData, scale } = sprite;
  const fresh = makeTextSprite(text, options);
  sprite.material.map?.dispose();
  sprite.material.dispose();
  sprite.material = fresh.material;
  sprite.material.depthTest = false;
  userData.base = fresh.scale.clone();
  scale.copy(fresh.scale).multiplyScalar(typeof userData.k === "number" ? userData.k : 1);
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
