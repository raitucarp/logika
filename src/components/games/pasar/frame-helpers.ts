import * as THREE from "three";
import { flatMap, map } from "lodash-es";

/**
 * Camera framing on a screen box. Wide canvases keep the HUD chips in the
 * top ~16% and fit the height; portrait canvases (where the stage widens the
 * view by 1.25 / aspect) leave room in CSS px for the HUD (two rows on
 * phones, one on tablets) and the overlay buttons, and fit whichever side is
 * tighter.
 */
export const SQUARE_ROOT_OF_TWO = Math.SQRT2;

export const boxCorners = (box: THREE.Box3) => {
  const createBoxCorner = (x: number) => {
    const createDepthCorners = (y: number) => {
      const createCorner = (z: number) => new THREE.Vector3(x, y, z);
      return map([box.min.z, box.max.z], createCorner);
    };
    return flatMap([box.min.y, box.max.y], createDepthCorners);
  };
  return flatMap([box.min.x, box.max.x], createBoxCorner);
};
