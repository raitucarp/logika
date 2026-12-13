import { floor, max, map, min } from "lodash-es";
import type { RoundSpec, Spec } from "./types";

/**
 * Geometry of the hill, in the site's own frame: the site group is turned 45°
 * so that local x runs straight across the screen and local −z (with height)
 * runs up the screen. Terrace 1 is the front, lowest step; every higher
 * terrace stands one step further back and one rise higher. The grid holds
 * the spacing, which is tighter and taller-texted on portrait phones.
 */

export const SITE_TURN = Math.PI / 4;
export const SLIP_ROWS = 5;
export const SLIP_DY = 0.34;
export const SLIP_TOP = 2.45;

export interface Grid {
  /** Distance between two stones of a terrace (and of a yard row). */
  sx: number;
  depth: number;
  rise: number;
  yardZ: number;
  rowZ: number;
  /** Most stones in one row of the yard. */
  perRow: number;
  /** Heights of a stone's name and of its comparison tag above its base. */
  labelY: number;
  tagY: number;
  /** Scale of a stone's block (and its pad, ring and click volume). */
  body: number;
}

export const LANDSCAPE_GRID: Grid = { sx: 1, depth: 0.95, rise: 0.42, yardZ: 1.45, rowZ: 0.9, perRow: 4, labelY: 0.8, tagY: 1.1, body: 1 };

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

/** Extents shared by every round of the level, so the hill and the camera stay put. */
export function extentsOf(spec: Spec, g: Grid) {
  const width = max(map(spec.rounds, "width")) ?? 2;
  const terraces = max(map(spec.rounds, "terraces")) ?? 4;
  const slipsOf = (r: RoundSpec) =>
    (r.rules?.length ?? 0) + (r.law?.length ?? 0) + (r.relation === "cards" ? r.stones.length : 0) + (r.ledger === "close" ? r.stones.length : 0);
  const slips = max(map(spec.rounds, slipsOf)) ?? 1;
  const basket = max(map(spec.rounds, (r) => (r.ledger === "close" ? r.stones.length + (r.decoys?.length ?? 0) : 0))) ?? 0;
  const stones = max(map(spec.rounds, (r) => r.stones.length)) ?? 1;
  const length = Math.max(width, 2) * g.sx + 0.6;
  return {
    width,
    terraces,
    slips,
    basket,
    stones,
    /** Length of a terrace along x. */
    length,
    lontarX: -length / 2 - 2.3,
    gongX: length / 2 + 1.55,
    backZ: terraceZ(g, terraces) - g.depth / 2,
  };
}

export type Extents = ReturnType<typeof extentsOf>;

/** Columns of slips (at most five rows each) and the x of column c. */
export const slipColumns = (n: number) => Math.max(1, Math.ceil(n / SLIP_ROWS));
export const slipSpot = (i: number, n: number, x0: number, dx = 1.5) => {
  const cols = slipColumns(n);
  return { x: x0 + (floor(i / SLIP_ROWS) - (cols - 1) / 2) * dx, y: SLIP_TOP - (i % SLIP_ROWS) * SLIP_DY };
};
