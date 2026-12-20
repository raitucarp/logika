import * as THREE from "three";
import { makeTextSprite } from "../engine";
import type { TextSpriteOptions } from "../engine/text-sprite";

interface DisposeSpriteMaterialInput {
  material: THREE.SpriteMaterial;
}

/** Sprite and hit-volume helpers shared by the betang's pieces. */

/** A camera-facing label drawn over the scene (never hidden behind wood or roof). */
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

export type Measure = typeof measure;

const disposeSpriteMaterial = ({ material }: DisposeSpriteMaterialInput) => {
  material.map?.dispose();
  material.dispose();
};

/**
 * Door-number labels change many times a second while the row scrolls, so
 * each (text, look) is drawn once per session and its material reused.
 */
export function createLabelCache() {
  const cache = new Map<string, { material: THREE.SpriteMaterial; scale: THREE.Vector3 }>();
  const get = (text: string, look: string, options: TextSpriteOptions) => {
    const key = `${look}|${text}`;
    const hit = cache.get(key);
    if (hit) return hit;
    const sprite = makeTextSprite(text, options);
    sprite.material.depthTest = false;
    const made = { material: sprite.material, scale: sprite.scale.clone() };
    cache.set(key, made);
    return made;
  };
  /** Shows `text` in the given look on an existing sprite. */
  const apply = (sprite: THREE.Sprite, text: string, look: string, options: TextSpriteOptions) => {
    const { material, scale } = get(text, look, options);
    const { opacity } = sprite.material;
    sprite.material = material;
    sprite.scale.copy(scale);
    sprite.userData.base = scale.clone();
    material.opacity = opacity;
  };
  const dispose = () => {
    cache.forEach(disposeSpriteMaterial);
    cache.clear();
  };
  return { apply, dispose };
}

export type LabelCache = ReturnType<typeof createLabelCache>;

const disposeMaterial = (material: THREE.Material) => material.dispose();
const disposeChild = (child: THREE.Object3D) => {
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
  node.traverse(disposeChild);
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
