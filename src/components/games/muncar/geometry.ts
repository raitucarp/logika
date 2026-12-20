import * as THREE from "three";
import type { Slip } from "./types";

/**
 * Where slips stand. The hall floor is laid out as the grid ℕ² with the
 * origin ⟨0, 0⟩ in the corner nearest the viewer: masuk runs up to the
 * right, keluar up to the left, so a diagonal step (one more in and one more
 * out) goes straight up the screen and each class of matching slips is a
 * vertical line. Tile centres sit on whole world coordinates (the floor's
 * grid lines fall between them): world x = −keluar, z = −masuk.
 */

const SQUARE_ROOT_OF_TWO = Math.SQRT2;
const SQUARE_ROOT_OF_SIX = Math.sqrt(6);
/** Screen height of one unit of world height. */
export const screenY = Math.sqrt(2 / 3);

/** World point of a (possibly fractional) slip position at height y. */
export const worldOf = (slip: readonly [number, number], y = 0) => new THREE.Vector3(-slip[1], y, -slip[0]);

/** Screen offset (in world units) of a slip position at height y: x across, y up. */
export const screenOf = (slip: readonly [number, number], y = 0) => ({
  screenX: (slip[0] - slip[1]) / SQUARE_ROOT_OF_TWO,
  screenY: screenY * y + (slip[0] + slip[1]) / SQUARE_ROOT_OF_SIX,
});

/** Ground point (y = 0, world frame) shown at a screen offset. */
export const groundAt = (screenX: number, screenY: number) => ({
  x: (SQUARE_ROOT_OF_TWO * screenX - SQUARE_ROOT_OF_SIX * screenY) / 2,
  z: (-SQUARE_ROOT_OF_TWO * screenX - SQUARE_ROOT_OF_SIX * screenY) / 2,
});

/** World point at height y that shows at a screen offset. */
export function worldAtScreen(screenX: number, otherScreenY: number, y: number) {
  const ground = groundAt(screenX, otherScreenY - screenY * y);
  return new THREE.Vector3(ground.x, y, ground.z);
}

/** The whole tile under a ground point. */
export const slipAt = ({ z, x }: THREE.Vector3): Slip => [Math.round(-z), Math.round(-x)];

/** Screen units between the centres of neighbouring diagonals (classes one apart). */
export const LANE_GAP = 1 / SQUARE_ROOT_OF_TWO;

/** Screen height of one diagonal step. */
export const STEP_RISE = 2 / SQUARE_ROOT_OF_SIX;

/** The diagonal step and its screen length. */
export const DIAGONAL = new THREE.Vector3(-1, 0, -1).normalize();
export const DIAGONAL_LENGTH = SQUARE_ROOT_OF_TWO;
