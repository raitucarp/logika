import * as THREE from "three";
import type { Cell } from "./types";

/**
 * World layout of the weaving yard. The first element of a pair (weft rows)
 * runs along +z, the second (warp columns) along +x, so ⟨x, y⟩ sits at
 * world (y, 0, x). Seen from the isometric camera the diagonal ⟨x, x⟩ is a
 * vertical line down the middle of the mat: x < y lies in the right half
 * (above the diagonal of the written table), x > y in the left half.
 * Where the order board and the tool rack stand comes from the plan (plan.ts).
 */

const SQUARE_ROOT_OF_TWO = Math.SQRT2;
const SQUARE_ROOT_OF_SIX = Math.sqrt(6);

/** Screen offset of a world point for the true-isometric camera (x right, y up). */
export const toScreen = (x: number, y: number, z: number) => ({
  screenX: (x - z) / SQUARE_ROOT_OF_TWO,
  screenY: (-x + 2 * y - z) / SQUARE_ROOT_OF_SIX,
});

/** World point at height `y` shown at a screen offset. */
export const fromScreen = (screenX: number, screenY: number, y: number) =>
  new THREE.Vector3(
    (SQUARE_ROOT_OF_TWO * screenX + 2 * y - SQUARE_ROOT_OF_SIX * screenY) / 2,
    y,
    (2 * y - SQUARE_ROOT_OF_SIX * screenY - SQUARE_ROOT_OF_TWO * screenX) / 2
  );

/** Screen height of one world unit of height. */
export const RISE = 2 / SQUARE_ROOT_OF_SIX;

/** Shift toward the camera that keeps a sign in front of the plank it hangs on. */
export const FRONT = new THREE.Vector3(0.12, 0.12, 0.12);

/**
 * Point shown at (sx, sy) on an upright plank (facing the camera) that stands
 * on the yard where the screen height is `base`.
 */
export const onPlank = (screenX: number, screenY: number, base: number) =>
  fromScreen(screenX, screenY, GROUND_TOP + (screenY - base) / RISE);

/** World heights of the text sprites (a sprite is `size` tall and the glyphs two thirds of it). */
export interface TextSizes {
  readonly plate: number;
  readonly name: number;
  readonly title: number;
  readonly line: number;
  readonly tool: number;
  readonly bell: number;
  readonly cursor: number;
  readonly mark: number;
}

/** One size for every text. */
export const evenText = (textSize: number): TextSizes => ({
  plate: textSize,
  name: textSize,
  title: textSize,
  line: textSize,
  tool: textSize,
  bell: textSize,
  cursor: textSize,
  mark: textSize,
});

/** Height of the mat surface. */
export const MATERIAL_Y = 0.06;
/** Top of the packed-earth yard; props stand on it. */
export const GROUND_TOP = -0.18;
/** Distance of the row and column beams from the first crossing. */
export const BEAM = -1.0;

export interface Layout {
  readonly memberCount: number;
  readonly cellPosition: (cell: Cell) => THREE.Vector3;
}

export const makeLayout = (memberCount: number): Layout => ({
  memberCount,
  cellPosition: ([index, innerIndex]) => new THREE.Vector3(innerIndex, MATERIAL_Y, index),
});
