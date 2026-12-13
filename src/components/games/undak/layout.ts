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
  sx: number;
  depth: number;
  rise: number;
  yardZ: number;
  rowZ: number;
  /** Most stones in one row of the yard. */
  perRow: number;
  /** Height of a stone's name above its base. */
  labelY: number;
  /** Scale of a stone's block (and its pad, ring and click volume). */
  body: number;
}

export const terraceTop = (g: Grid, k: number) => k * g.rise;
export const terraceZ = (g: Grid, k: number) => -(k - 1) * g.depth;
/** Height of a stone's base on terrace k (the block's bevel sits above its nominal top). */
export const standY = (g: Grid, k: number) => terraceTop(g, k) + 0.06;

/** Slot j of a terrace holding `width` stones, centred on x = 0. */
export const slotX = (g: Grid, j: number, width: number) => (j - (width - 1) / 2) * g.sx;

/** Yard spot of the i-th stone (rows of `perRow` in front of the punden). */
export function yardSpot(g: Grid, i: number, n: number) {
  const perRow = min([n, g.perRow]) ?? g.perRow;
  return { x: ((i % g.perRow) - (perRow - 1) / 2) * g.sx, z: g.yardZ + floor(i / g.perRow) * g.rowZ };
}

/** What every round of the level needs at most: terrace width, terraces and stones. */
export function roomOf(spec: Spec) {
  return {
    width: max(map(spec.rounds, "width")) ?? 2,
    terraces: max(map(spec.rounds, "terraces")) ?? 4,
    stones: max(map(spec.rounds, (r) => r.stones.length)) ?? 1,
  };
}

export type Room = ReturnType<typeof roomOf>;

/** Extents shared by every round of the level, so the hill and the camera stay put. */
export function extentsOf(spec: Spec, g: Grid) {
  const room = roomOf(spec);
  return {
    ...room,
    /** Length of a terrace along x. */
    length: Math.max(room.width, 2) * g.sx + 0.6,
  };
}

export type Extents = ReturnType<typeof extentsOf>;
