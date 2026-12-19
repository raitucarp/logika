import { floor } from "lodash-es";
import type { Grid, Room } from "./layout";
import type { Measures } from "./measure";

/**
 * The centre of every composition, worked out on screen in the site's own
 * frame (screen x = local x, screen y = K·y − Q·z): the terraces with their
 * signs on the left, and the yard rows in front. Every label is `s` tall;
 * slots, steps and yard rows are made wide and deep enough for one label.
 */

export const K = 2 / Math.sqrt(6);
export const Q = 1 / Math.sqrt(3);
export const RISE = 0.34;
/** Gong and elder are drawn at this scale. */
export const BODY = 0.75;
const LIFT = 0.37;
/** A stone's click volume (times its body scale): just the block, its name is clickable itself. */
export const STONE_HIT = { w: 0.64, h: 0.46, d: 0.6 };

/** Screen y of a local point, and the local height that shows at screen y for depth z. */
export const screenY = (y: number, z: number) => K * y - Q * z;
export const heightAt = (sy: number, z: number) => (sy + Q * z) / K;

/** Height of a gong or elder sign above its base, and the screen depth below the sign their bodies need. */
export const fixtureSignY = (s: number) => 1.35 * BODY + (s / 2 + 0.05) / K;
export const fixtureDrop = (s: number) => K * fixtureSignY(s) + Q * 0.3;

/** `yardAvail`: how wide the yard rows may grow. */
export function pundenAt(measures: Measures, room: Room, s: number, yardAvail: number) {
  const { stone, sign } = measures;
  const sx = Math.max(1, stone * s + 0.14);
  // A terrace step must hold one row of text.
  const depth = Math.max(0.8, (s + 0.12 - K * RISE) / Q);
  // Stones grow to fill their slot and their step (labels set the slot width).
  const body = Math.min(1.8, Math.max(1, Math.min((sx - 0.25) / 0.5, (depth - 0.2) / 0.5)));
  const length = Math.max(room.width, 2) * sx + 0.6;
  const labelY = 0.4 * body + 0.06 + (s / 2 + 0.03) / K;
  const stand = (k: number) => k * RISE + 0.06;
  const signW = sign * s;
  const [left, right] = [-length / 2 - 0.08 - signW, length / 2];
  // The comparison sign joins the name, so the held stone's name is the highest text.
  const top = screenY(stand(room.terraces) + LIFT + labelY, -(room.terraces - 1) * depth) + s / 2;

  const rows = Math.ceil(room.stones / Math.min(room.stones, Math.max(1, floor(yardAvail / sx))));
  const perRow = Math.ceil(room.stones / rows);
  const signBottom = screenY(stand(1) + 0.1, 0) - s / 2;
  // How far above its base a yard stone's click volume and its name reach on screen.
  const hitTop = (K * STONE_HIT.h + (Q * STONE_HIT.d) / 2) * body;
  const nameBottom = K * (0.06 + labelY) - s / 2;
  const reach = Math.max(hitTop, nameBottom + s);
  const yardZ = Math.max(depth / 2 + 0.36 * body + 0.1, (reach - signBottom + 0.06) / Q);
  const rowZ = Math.max(0.75 * body + 0.05, (reach - nameBottom + 0.06) / Q);
  const yardHalf = (perRow * sx) / 2;
  const grid: Grid = { sx, depth, rise: RISE, yardZ, rowZ, perRow, labelY, body };
  return {
    grid,
    rows,
    signX: -length / 2 - 0.08 - signW / 2,
    x0: Math.min(left, -yardHalf),
    x1: Math.max(right, yardHalf),
    top,
    bottom: screenY(0, yardZ + (rows - 1) * rowZ + 0.3 * body),
    backZ: -(room.terraces - 1) * depth - depth / 2,
  };
}

export type Punden = ReturnType<typeof pundenAt>;
