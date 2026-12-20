import * as THREE from "three";
import { flatMap, map } from "lodash-es";

/**
 * Screen-space helpers for the true-isometric camera and the camera framing:
 * the playable items and their panel are framed between the HUD band at the
 * top and the overlay buttons at the bottom, on every canvas shape.
 */
export const SQUARE_ROOT_OF_TWO = Math.SQRT2;

export const SQUARE_ROOT_OF_SIX = Math.sqrt(6);

export interface ScreenPoint {
  readonly screenX: number;
  readonly screenY: number;
}

/** Screen offset of a world point (x right, y up). */
export const toScreen = ({ x, z, y }: THREE.Vector3): ScreenPoint => ({
  screenX: (x - z) / SQUARE_ROOT_OF_TWO,
  screenY: (2 * y - x - z) / SQUARE_ROOT_OF_SIX,
});

/** Two screen corners of a `w × h` camera-facing rectangle centred on a world point. */
export const spriteRectangle = (center: THREE.Vector3, width: number, height: number): ScreenPoint[] => {
  const point = toScreen(center);
  return [
    { screenX: point.screenX - width / 2, screenY: point.screenY - height / 2 },
    { screenX: point.screenX + width / 2, screenY: point.screenY + height / 2 },
  ];
};

const boxCorners = (box: THREE.Box3) => {
  const createBoxCorner = (x: number) => {
    const createCornersAtY = (y: number) => {
      const createCornerPoint = (z: number) => new THREE.Vector3(x, y, z);
      return map([box.min.z, box.max.z], createCornerPoint);
    };
    return flatMap([box.min.y, box.max.y], createCornersAtY);
  };
  return flatMap([box.min.x, box.max.x], createBoxCorner);
};

const pointsOf = (node: THREE.Object3D): ScreenPoint[] => {
  if (node instanceof THREE.Sprite) {
    const point = node.getWorldScale(new THREE.Vector3());
    return spriteRectangle(node.getWorldPosition(new THREE.Vector3()), point.x, point.y);
  }
  return node instanceof THREE.Mesh ? map(boxCorners(new THREE.Box3().setFromObject(node)), toScreen) : [];
};

const shown = (node: THREE.Object3D): THREE.Object3D[] =>
  node.visible ? [node, ...flatMap(node.children, shown)] : [];

const updateMatrixWorldForScreenPoints = (root: THREE.Object3D) => root.updateMatrixWorld(true);

/** Screen points covering every visible sprite and mesh under `roots`. */
export function screenPoints(roots: THREE.Object3D[]) {
  roots.forEach(updateMatrixWorldForScreenPoints);
  return flatMap(flatMap(roots, shown), pointsOf);
}
