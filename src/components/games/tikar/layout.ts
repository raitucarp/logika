import * as THREE from "three";
import type { Cell } from "./types";

/**
 * World layout of the weaving yard. The first element of a pair (weft rows)
 * runs along +z, the second (warp columns) along +x, so ⟨x, y⟩ sits at
 * world (y, 0, x). Seen from the isometric camera the diagonal ⟨x, x⟩ is a
 * vertical line down the middle of the mat: x < y lies in the right half
 * (above the diagonal of the written table), x > y in the left half.
 * The order board stands beyond the mat's left corner, the tool rack beyond
 * its right corner, so nothing sits in the top band kept for the HUD.
 */

const S2 = Math.SQRT2;
const S6 = Math.sqrt(6);

/** Screen offset of a world point for the true-isometric camera (x right, y up). */
export const toScreen = (x: number, y: number, z: number) => ({ sx: (x - z) / S2, sy: (-x + 2 * y - z) / S6 });

/** Ground point (y = 0) shown at a screen offset. */
export const groundAt = (sx: number, sy: number) => new THREE.Vector3((S2 * sx - S6 * sy) / 2, 0, (-S2 * sx - S6 * sy) / 2);

/** Height of the mat surface. */
export const MAT_Y = 0.06;
/** Top of the packed-earth yard; props stand on it. */
export const GROUND_TOP = -0.18;
/** Distance of the row and column beams from the first crossing. */
export const BEAM = -1.0;

export interface Layout {
  n: number;
  cellPos: (c: Cell) => THREE.Vector3;
  board: THREE.Vector3;
  customer: THREE.Vector3;
  vats: THREE.Vector3;
  rack: THREE.Vector3;
  bell: THREE.Vector3;
}

export function makeLayout(n: number): Layout {
  const left = toScreen(BEAM, 0, n);
  const right = toScreen(n, 0, BEAM);
  const yardAt = (sx: number, sy: number) => groundAt(sx, sy).setY(GROUND_TOP);
  return {
    n,
    cellPos: ([i, j]) => new THREE.Vector3(j, MAT_Y, i),
    board: yardAt(left.sx - 2.4, left.sy - 0.4),
    customer: yardAt(left.sx - 0.9, left.sy - 1.5),
    vats: yardAt(left.sx + 0.3, left.sy - 2.4),
    rack: yardAt(right.sx + 1.9, right.sy - 0.5),
    bell: yardAt(right.sx + 0.7, right.sy - 2.2),
  };
}
