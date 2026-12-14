import * as THREE from "three";
import type { TileCoord } from "./types";

/** Nearest ancestor (or self) flagged with `userData.pick`. */
const pickableAncestor = (obj: THREE.Object3D | null): THREE.Object3D | null =>
  !obj ? null : obj.userData.pick ? obj : pickableAncestor(obj.parent);

/** True when the object and every ancestor are visible (three's raycaster ignores `visible`). */
const shown = (obj: THREE.Object3D | null): boolean => !obj || (obj.visible && shown(obj.parent));

/** A label drawn over the scene (depth test off): it is seen on top, so it wins the pick. */
const overlay = (obj: THREE.Object3D) => obj instanceof THREE.Sprite && !obj.material.depthTest;

export function createPicker(camera: THREE.Camera, canvas: HTMLCanvasElement, root: THREE.Object3D) {
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  const aim = (clientX: number, clientY: number) => {
    const rect = canvas.getBoundingClientRect();
    ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    return raycaster;
  };

  const pick = (clientX: number, clientY: number, targets?: THREE.Object3D[]) => {
    const hits = aim(clientX, clientY).intersectObjects(targets ?? root.children, true);
    const live = hits.filter((h) => pickableAncestor(h.object) && shown(h.object));
    // Then anything flagged `pickFirst` (a boat over its berth's wide hit box), then the nearest.
    const first = (h: THREE.Intersection) => pickableAncestor(h.object)?.userData.pickFirst === true;
    const hit = live.find((h) => overlay(h.object)) ?? live.find(first) ?? live[0];
    return hit ? pickableAncestor(hit.object) : null;
  };

  const pickGround = (clientX: number, clientY: number, height = 0) => {
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -height);
    const point = new THREE.Vector3();
    return aim(clientX, clientY).ray.intersectPlane(plane, point) ? point : null;
  };

  const pickTile = (clientX: number, clientY: number): TileCoord | null => {
    const p = pickGround(clientX, clientY);
    return p ? { x: Math.round(p.x), z: Math.round(p.z) } : null;
  };

  return { pick, pickGround, pickTile };
}
