import * as THREE from "three";
import type { TileCoordinate } from "./types";

const UP = new THREE.Vector3(0, 1, 0);

/** Nearest ancestor (or self) flagged with `userData.pick`. */
const pickableAncestor = (node: THREE.Object3D | null): THREE.Object3D | null => {
  if (!node) return null;
  const { userData, parent } = node;
  return userData.pick ? node : pickableAncestor(parent);
};

/** True when the object and every ancestor are visible (three's raycaster ignores `visible`). */
const isShown = (node: THREE.Object3D | null): boolean => !node || (node.visible && isShown(node.parent));

/** A label drawn over the scene (depth test off): it is seen on top, so it wins the pick. */
const isOverlayHit = ({ object }: THREE.Intersection) => object instanceof THREE.Sprite && !object.material.depthTest;

const isPickableHit = ({ object }: THREE.Intersection) => pickableAncestor(object) !== null && isShown(object);

/** Flagged `pickFirst`: it wins over nearer hits (a boat over its berth's wide hit box). */
const isFirstChoiceHit = ({ object }: THREE.Intersection) => pickableAncestor(object)?.userData.pickFirst === true;

export function createPicker(camera: THREE.Camera, canvas: HTMLCanvasElement, root: THREE.Object3D) {
  const raycaster = new THREE.Raycaster();
  const deviceCoordinates = new THREE.Vector2();

  const aim = (clientX: number, clientY: number) => {
    const { left, top, width, height } = canvas.getBoundingClientRect();
    const deviceX = ((clientX - left) / width) * 2 - 1;
    const deviceY = -((clientY - top) / height) * 2 + 1;
    deviceCoordinates.set(deviceX, deviceY);
    raycaster.setFromCamera(deviceCoordinates, camera);
    return raycaster;
  };

  /** Labels drawn on top first, then first choices, then the nearest hit. */
  const pick = (clientX: number, clientY: number, targets: THREE.Object3D[] = root.children) => {
    const hits = aim(clientX, clientY).intersectObjects(targets, true);
    const pickableHits = hits.filter(isPickableHit);
    const [nearestHit] = pickableHits;
    const chosenHit = pickableHits.find(isOverlayHit) ?? pickableHits.find(isFirstChoiceHit) ?? nearestHit;
    return chosenHit ? pickableAncestor(chosenHit.object) : null;
  };

  const pickGround = (clientX: number, clientY: number, height = 0) => {
    const groundPlane = new THREE.Plane(UP, -height);
    const groundPoint = new THREE.Vector3();
    const { ray } = aim(clientX, clientY);
    return ray.intersectPlane(groundPlane, groundPoint);
  };

  const pickTile = (clientX: number, clientY: number): TileCoordinate | null => {
    const groundPoint = pickGround(clientX, clientY);
    return groundPoint && { x: Math.round(groundPoint.x), z: Math.round(groundPoint.z) };
  };

  return { pick, pickGround, pickTile };
}
