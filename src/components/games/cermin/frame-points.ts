import * as THREE from "three";
import { flatMap, map } from "lodash-es";

/**
 * Screen-space helpers for the true-isometric camera and the framing. The
 * view keeps bands free (in CSS px): the title and HUD chips at the top
 * (two rows each on phones, one on tablets, ~16% on wide canvases) and the
 * "Peta babak" / "Ulangi babak" buttons at the bottom. The stage widens
 * portrait views by 1.25 / aspect itself, so the half height handed to it
 * is divided by that.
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

/** Screen rectangle of a sprite (its world position and scale). */
export const spriteRectangle = (sprite: THREE.Sprite): ScreenPoint[] => {
  const point = toScreen(sprite.getWorldPosition(new THREE.Vector3()));
  const otherPoint = sprite.getWorldScale(new THREE.Vector3());
  return [
    { screenX: point.screenX - otherPoint.x / 2, screenY: point.screenY - otherPoint.y / 2 },
    { screenX: point.screenX + otherPoint.x / 2, screenY: point.screenY + otherPoint.y / 2 },
  ];
};

const boxCorners = (box: THREE.Box3) => {
  const createBoxCorner = (x: number) => {
    const listCornersAtHeight = (y: number) => {
      const createCorner = (z: number) => new THREE.Vector3(x, y, z);
      return map([box.min.z, box.max.z], createCorner);
    };
    return flatMap([box.min.y, box.max.y], listCornersAtHeight);
  };
  return flatMap([box.min.x, box.max.x], createBoxCorner);
};

/** Corners of a mesh's own bounding box, placed in the world (tight for flat or turned meshes). */
const meshPoints = (mesh: THREE.Mesh) => {
  if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
  const box = mesh.geometry.boundingBox ?? new THREE.Box3();
  const toScreenCorner = (boxCorner: THREE.Vector3) => toScreen(boxCorner.applyMatrix4(mesh.matrixWorld));
  return map(boxCorners(box), toScreenCorner);
};

export const pointsOf = (node: THREE.Object3D): ScreenPoint[] => {
  if (node instanceof THREE.Sprite) return spriteRectangle(node);
  return node instanceof THREE.Mesh ? meshPoints(node) : [];
};
