import { floor, max, map, min } from "lodash-es";
import type { Spec } from "./types";

/**
 * Geometry of the hill, in the site's own frame: the site group is turned 45°
 * so that local x runs straight across the screen and local −z (with height)
 * runs up the screen. Terrace 1 is the front, lowest step; every higher
 * terrace stands one step further back and one rise higher. The grid holds
 * the spacing, worked out per canvas from the size of the labels.
 */

export const SITE_TURN = Math.PI / 4;

export interface Grid {
  /** Distance between two stones of a terrace (and of a yard row). */
  readonly sx: number;
  readonly depth: number;
  readonly rise: number;
  readonly yardZ: number;
  readonly rowZ: number;
  /** Most stones in one row of the yard. */
  readonly perRow: number;
  /** Height of a stone's name above its base. */
  readonly labelY: number;
  /** Scale of a stone's block (and its pad, ring and click volume). */
  readonly body: number;
}

export const terraceTop = ({ rise }: Grid, k: number) => k * rise;
export const terraceZ = ({ depth }: Grid, k: number) => -(k - 1) * depth;
/** Height of a stone's base on terrace k (the block's bevel sits above its nominal top). */
export const standY = (grid: Grid, k: number) => terraceTop(grid, k) + 0.06;

/** Slot j of a terrace holding `width` stones, centred on x = 0. */
export const slotX = ({ sx }: Grid, j: number, width: number) => (j - (width - 1) / 2) * sx;

/** Yard spot of the i-th stone (rows of `perRow` in front of the punden). */
export function yardSpot(grid: Grid, index: number, n: number) {
  const { sx, yardZ, rowZ } = grid;
  const perRow = min([n, grid.perRow]) ?? grid.perRow;
  return { x: ((index % grid.perRow) - (perRow - 1) / 2) * sx, z: yardZ + floor(index / grid.perRow) * rowZ };
}

/** What every round of the level needs at most: terrace width, terraces and stones. */
export function roomOf(spec: Spec) {
  const { rounds } = spec;
  return {
    width: max(map(rounds, "width")) ?? 2,
    terraces: max(map(rounds, "terraces")) ?? 4,
    stones: max(map(rounds, ({ stones }) => stones.length)) ?? 1,
  };
}

export type Room = ReturnType<typeof roomOf>;

/** Extents shared by every round of the level, so the hill and the camera stay put. */
export function extentsOf(spec: Spec, grid: Grid) {
  const room = roomOf(spec);
  return {
    ...room,
    /** Length of a terrace along x. */
    length: Math.max(room.width, 2) * grid.sx + 0.6,
  };
}

export type Extents = ReturnType<typeof extentsOf>;
