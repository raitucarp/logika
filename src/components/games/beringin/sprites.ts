import * as THREE from "three";
import { makeTextSprite } from "../engine";
import type { TextSpriteOptions } from "../engine/text-sprite";

/** Sprite and hit-volume helpers shared by the banyan's pieces. */

/** A camera-facing label drawn over the scene (never hidden behind wood or leaves). */
export function label(text: string, opts: TextSpriteOptions) {
  const s = makeTextSprite(text, opts);
  s.material.depthTest = false;
  s.renderOrder = 7;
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

/** Invisible but raycastable mesh (the picker skips only `visible = false`); ignored by the framer. */
export function hitMesh(geometry: THREE.BufferGeometry) {
  const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }));
  mesh.userData.noFrame = true;
  return mesh;
}

export const hitBall = (r: number) => hitMesh(new THREE.SphereGeometry(r, 10, 8));

export function hitBox(w: number, h: number, d: number) {
  const mesh = hitMesh(new THREE.BoxGeometry(w, h, d));
  mesh.position.y = h / 2;
  return mesh;
}
