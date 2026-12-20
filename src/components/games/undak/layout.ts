import { floor, max, map, min } from "lodash-es";
import type { Specification, RoundSpecification } from "./types";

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
  readonly stoneSpacing: number;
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

export const terraceTop = ({ rise }: Grid, terrace: number) => terrace * rise;
export const terraceZ = ({ depth }: Grid, terrace: number) => -(terrace - 1) * depth;
/** Height of a stone's base on terrace k (the block's bevel sits above its nominal top). */
export const standY = (grid: Grid, terrace: number) => terraceTop(grid, terrace) + 0.06;

/** Slot j of a terrace holding `width` stones, centred on x = 0. */
export const slotX = ({ stoneSpacing }: Grid, index: number, width: number) => (index - (width - 1) / 2) * stoneSpacing;

/** Yard spot of the i-th stone (rows of `perRow` in front of the punden). */
export function yardSpot(grid: Grid, index: number, stoneCount: number) {
  const { stoneSpacing, yardZ, rowZ } = grid;
  const perRow = min([stoneCount, grid.perRow]) ?? grid.perRow;
  return { x: ((index % grid.perRow) - (perRow - 1) / 2) * stoneSpacing, z: yardZ + floor(index / grid.perRow) * rowZ };
}

const readRoundLength = ({ stones }: RoundSpecification) => stones.length;

/** What every round of the level needs at most: terrace width, terraces and stones. */
export function roomOf(specification: Specification) {
  const { rounds } = specification;
  return {
    width: max(map(rounds, "width")) ?? 2,
    terraces: max(map(rounds, "terraces")) ?? 4,
    stones: max(map(rounds, readRoundLength)) ?? 1,
  };
}

export type Room = ReturnType<typeof roomOf>;

/** Extents shared by every round of the level, so the hill and the camera stay put. */
export function extentsOf(specification: Specification, grid: Grid) {
  const room = roomOf(specification);
  return {
    ...room,
    /** Length of a terrace along x. */
    length: Math.max(room.width, 2) * grid.stoneSpacing + 0.6,
  };
}

export type Extents = ReturnType<typeof extentsOf>;
