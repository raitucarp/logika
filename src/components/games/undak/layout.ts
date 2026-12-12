import { floor, max, map, min } from "lodash-es";
import type { RoundSpec, Spec } from "./types";

/**
 * Geometry of the hill, in the site's own frame: the site group is turned 45°
 * so that local x runs straight across the screen and local −z (with height)
 * runs up the screen. Terrace 1 is the front, lowest step; every higher
 * terrace stands one step further back and one rise higher.
 */

export const SITE_TURN = Math.PI / 4;
export const SX = 1.0;
export const DEPTH = 0.95;
export const RISE = 0.42;
export const YARD_Z = 1.45;
export const ROW_Z = 0.9;
export const SLIP_ROWS = 5;
export const SLIP_DY = 0.34;
export const SLIP_TOP = 2.45;

export const terraceTop = (k: number) => k * RISE;
export const terraceZ = (k: number) => -(k - 1) * DEPTH;

/** Slot j of a terrace holding `width` stones, centred on x = 0. */
export const slotX = (j: number, width: number) => (j - (width - 1) / 2) * SX;

/** Yard spot of the i-th stone (rows of four in front of the punden). */
export function yardSpot(i: number, n: number) {
  const perRow = min([n, 4]) ?? 4;
  return { x: ((i % 4) - (perRow - 1) / 2) * SX, z: YARD_Z + floor(i / 4) * ROW_Z };
}

/** Extents shared by every round of the level, so the hill and the camera stay put. */
export function extentsOf(spec: Spec) {
  const width = max(map(spec.rounds, "width")) ?? 2;
  const terraces = max(map(spec.rounds, "terraces")) ?? 4;
  const slipsOf = (r: RoundSpec) =>
    (r.rules?.length ?? 0) + (r.law?.length ?? 0) + (r.relation === "cards" ? r.stones.length : 0) + (r.ledger === "close" ? r.stones.length : 0);
  const slips = max(map(spec.rounds, slipsOf)) ?? 1;
  const basket = max(map(spec.rounds, (r) => (r.ledger === "close" ? r.stones.length + (r.decoys?.length ?? 0) : 0))) ?? 0;
  const length = Math.max(width, 2) * SX + 0.6;
  return {
    width,
    terraces,
    slips,
    basket,
    /** Length of a terrace along x. */
    length,
    lontarX: -length / 2 - 2.3,
    gongX: length / 2 + 1.55,
    backZ: terraceZ(terraces) - DEPTH / 2,
  };
}

export type Extents = ReturnType<typeof extentsOf>;

/** Columns of slips (at most five rows each) and the x of column c. */
export const slipColumns = (n: number) => Math.max(1, Math.ceil(n / SLIP_ROWS));
export const slipSpot = (i: number, n: number, x0: number, dx = 1.5) => {
  const cols = slipColumns(n);
  return { x: x0 + (floor(i / SLIP_ROWS) - (cols - 1) / 2) * dx, y: SLIP_TOP - (i % SLIP_ROWS) * SLIP_DY };
};
