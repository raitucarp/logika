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

const S2 = Math.SQRT2;
const S6 = Math.sqrt(6);
/** Screen height of one unit of world height. */
export const SY = Math.sqrt(2 / 3);

/** World point of a (possibly fractional) slip position at height y. */
export const worldOf = (s: readonly [number, number], y = 0) => new THREE.Vector3(-s[1], y, -s[0]);

/** Screen offset (in world units) of a slip position at height y: x across, y up. */
export const screenOf = (s: readonly [number, number], y = 0) => ({ sx: (s[0] - s[1]) / S2, sy: SY * y + (s[0] + s[1]) / S6 });

/** Ground point (y = 0, world frame) shown at a screen offset. */
export const groundAt = (sx: number, sy: number) => ({ x: (S2 * sx - S6 * sy) / 2, z: (-S2 * sx - S6 * sy) / 2 });

/** World point at height y that shows at a screen offset. */
export function worldAtScreen(sx: number, sy: number, y: number) {
  const ground = groundAt(sx, sy - SY * y);
  return new THREE.Vector3(ground.x, y, ground.z);
}

/** The whole tile under a ground point. */
export const slipAt = ({ z, x }: THREE.Vector3): Slip => [Math.round(-z), Math.round(-x)];

/** Screen units between the centres of neighbouring diagonals (classes one apart). */
export const LANE_GAP = 1 / S2;

/** Screen height of one diagonal step. */
export const STEP_RISE = 2 / S6;

/** The diagonal step and its screen length. */
export const DIAGONAL = new THREE.Vector3(-1, 0, -1).normalize();
export const DIAGONAL_LENGTH = S2;
