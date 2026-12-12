import * as THREE from "three";
import type { TileCoord } from "./types";

/** Nearest ancestor (or self) flagged with `userData.pick`. */
const pickableAncestor = (obj: THREE.Object3D | null): THREE.Object3D | null =>
  !obj ? null : obj.userData.pick ? obj : pickableAncestor(obj.parent);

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
    const hit = hits.find((h) => pickableAncestor(h.object) && h.object.visible);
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
