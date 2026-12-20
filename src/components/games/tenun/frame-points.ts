import * as THREE from "three";
import { flatMap, map, max, min } from "lodash-es";

/**
 * Camera framing on the playable pieces only (bench, card, rack, tool
 * stations, their signs; scenery is flagged `noFrame`), with the top ~16%
 * left free for the HUD chips on wide canvases; portrait canvases keep bands
 * for the HUD and the overlay buttons.
 */
export const SQUARE_ROOT_OF_TWO = Math.SQRT2;

export const SQUARE_ROOT_OF_SIX = Math.sqrt(6);

interface ScreenPoint {
  readonly screenX: number;
  readonly screenY: number;
}

/** Screen offset of a world point for the true-isometric camera (x right, y up). */
export const toScreen = ({ x, z, y }: THREE.Vector3): ScreenPoint => ({
  screenX: (x - z) / SQUARE_ROOT_OF_TWO,
  screenY: (2 * y - x - z) / SQUARE_ROOT_OF_SIX,
});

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

/** Screen points covering one object: a sprite's rectangle or the corners of a mesh's box. */
const pointsOf = (node: THREE.Object3D): ScreenPoint[] => {
  if (node instanceof THREE.Sprite) {
    const point = toScreen(node.getWorldPosition(new THREE.Vector3()));
    const otherPoint = node.getWorldScale(new THREE.Vector3());
    return [
      { screenX: point.screenX - otherPoint.x / 2, screenY: point.screenY - otherPoint.y / 2 },
      { screenX: point.screenX + otherPoint.x / 2, screenY: point.screenY + otherPoint.y / 2 },
    ];
  }
  if (!(node instanceof THREE.Mesh)) return [];
  // The geometry's own box carried by the mesh's matrix: tight even for meshes of the turned site.
  if (!node.geometry.boundingBox) node.geometry.computeBoundingBox();
  const box = node.geometry.boundingBox ?? new THREE.Box3();
  const toCornerOnScreen = (boxCorner: THREE.Vector3) => toScreen(boxCorner.applyMatrix4(node.matrixWorld));
  return map(boxCorners(box), toCornerOnScreen);
};

/** The object and its visible descendants (skipping scenery and hit volumes flagged `noFrame`). */
const shown = (node: THREE.Object3D): THREE.Object3D[] =>
  node.visible && !node.userData.noFrame ? [node, ...flatMap(node.children, shown)] : [];

export interface ScreenBox {
  readonly screenX0: number;
  readonly screenX1: number;
  readonly screenY0: number;
  readonly screenY1: number;
}

/** Screen box of everything visible under `root` plus extra world points. */
export function screenBox(root: THREE.Object3D, extra: THREE.Vector3[]): ScreenBox {
  root.updateMatrixWorld(true);
  const all = [...flatMap(shown(root), pointsOf), ...map(extra, toScreen)];
  return {
    screenX0: min(map(all, "screenX")) ?? -5,
    screenX1: max(map(all, "screenX")) ?? 5,
    screenY0: min(map(all, "screenY")) ?? -3,
    screenY1: max(map(all, "screenY")) ?? 3,
  };
}
