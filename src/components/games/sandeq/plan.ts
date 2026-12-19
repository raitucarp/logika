import { flatMap, map, max, range, reduce, sum } from "lodash-es";
import type { ScreenBox } from "./frame";

/**
 * Where everything stands on the beach (site frame). The site group is
 * turned 45°, so local x runs straight across the screen and a point at
 * height y and depth z shows at sy = SY·y − SZ·z. The main column, from the
 * top: the boat's sign over its sail, the cargo crates on the deck with their
 * labels, the law board, the witness slots and (on wide canvases) Indah's
 * slate. The plaques stand in a second column beside it (wide) or below it
 * (tall). Rows are spaced on screen by the text height, so labels never
 * overlap at any text scale.
 */

export const SY = Math.sqrt(2 / 3);
export const SZ = 1 / Math.sqrt(3);
/** World height of in-world text at text scale 1 (signs are a little larger). */
export const SIZE = { text: 0.28, sign: 0.3 };
export const MIN_SIZE = 0.28;
export const DECK_Y = 0.34;
const CRATE_TOP = DECK_Y + 0.26;
const GAP = 0.12;
/** A plank: its sign height above the sand and the depth of its block. */
export const PLAQUE = { signY: 0.26, depth: 0.34 };

/** Depth at which a point at height y shows at screen height sy. */
export const zAt = (y: number, sy: number) => (SY * y - sy) / SZ;

/** Widths of the level's texts at text scale 1. */
export interface Dims {
  readonly cargo: number;
  readonly cells: number;
  readonly boat: number;
  readonly law: number;
  readonly slot: number;
  readonly line: number;
  /** Plaque widths of every check (one list per check). */
  readonly plaques: number[][];
}

/** Plaques laid in rows no wider than `room`: centre x of each and its row. */
function wrap(widths: number[], room: number, gap: number) {
  const rows = reduce(widths, (acc: number[][], width, index) => {
    const last = acc[acc.length - 1];
    const used = last ? sum(map(last, (j) => widths[j] + gap)) : Infinity;
    return last && used + width <= room ? [...acc.slice(0, -1), [...last, index]] : [...acc, [index]];
  }, []);
  return flatMap(rows, (row, r) => {
    const total = sum(map(row, (index) => widths[index])) + gap * (row.length - 1);
    return map(row, (index, position) => ({ x: -total / 2 + sum(map(row.slice(0, position), (q) => widths[q] + gap)) + widths[index] / 2, row: r }));
  });
}

export function makePlan(dimensions: Dims, c: { readonly k: number; readonly isTall: boolean }) {
  const { cargo, slot, line, cells } = dimensions;
  const { k, isTall } = c;
  const t = SIZE.text * k;
  const ts = SIZE.sign * k;
  const dx = Math.max(0.62, cargo * k + 0.12);
  const sdx = Math.max(0.9, slot * k + 0.24);
  const plaqueW = map(dimensions.plaques, (plaque) => map(plaque, (width) => width * k + 0.32));
  const widest = max(flatMap(plaqueW)) ?? 0;
  const other = Math.max(dimensions.boat * k + 0.3, dimensions.law * k + 0.3, 3 * sdx, isTall ? widest : line * k + 0.3);
  // Tall canvases put the crates in two rows on the deck when one row would be the widest thing.
  const rows = isTall && cells * dx > other ? 2 : 1;
  const cols = Math.ceil(cells / rows);
  // The hull runs past the crates at both ends; the mast stands on the free deck at the stern,
  // and the name sign moves right when it would cross the mast.
  const end = isTall ? 0.5 : 0.7;
  const length = cols * dx + 2 * end;
  const mastX = -(cols * dx) / 2 - end * 0.4;
  const signX = (width: number) => Math.max(0, mastX + 0.14 + width / 2);
  const half = Math.max(length / 2 + 0.3, signX(dimensions.boat * k) + (dimensions.boat * k) / 2);
  const w1 = Math.max(2 * half, other);
  const room = isTall ? Math.max(w1, widest) : widest;
  const dz = (t + 0.1) / SZ;

  // Main column, top down. Labels rise with the text so they clear their crate or pad.
  const yLabel = CRATE_TOP + (t / 2 + 0.15) / SY;
  const yPad = 0.06 + (t / 2 + 0.18) / SY;
  const signSy = -ts / 2;
  const cargoSy = -ts - GAP - t / 2;
  const frontSy = cargoSy - (rows - 1) * SZ * dz;
  const cargoLow = frontSy - (isTall ? 0.74 : SY * (yLabel - 0.05) + 0.3);
  const lawSy = cargoLow - GAP - ts / 2;
  const slotSy = lawSy - ts / 2 - GAP - t / 2;
  const slotLow = slotSy - SY * (yPad - 0.06) - 0.16;
  const lineSy = isTall ? [] : map(range(2), (index) => slotLow - GAP - t / 2 - index * (t + 0.08));
  const mainLow = isTall ? slotLow : (lineSy[1] ?? slotLow) - t / 2;

  // Plaques: a sign over a low wooden block; band from the sign's top to the block's front edge.
  const band = Math.max(t / 2 + SY * PLAQUE.signY + (SZ * PLAQUE.depth) / 2, t + 0.04);
  const laid = map(plaqueW, (ws) => wrap(ws, room, 0.2));
  const plaqueRows = max(map(laid, (l) => (max(map(l, "row")) ?? -1) + 1)) ?? 0;
  const colH = plaqueRows * band + Math.max(0, plaqueRows - 1) * 0.07;
  const cx1 = isTall ? 0 : -(room + 0.6) / 2;
  const cx2 = isTall ? 0 : (w1 + 0.6) / 2;
  const top2 = isTall ? mainLow - GAP : Math.min(0, (mainLow + colH) / 2);
  const plaqueSy = (row: number) => top2 - t / 2 - row * (band + 0.07);
  const plaques = map(laid, (l) => map(l, ({ x, row }) => ({ x: cx2 + x, sy: plaqueSy(row) })));
  const low = Math.min(mainLow, top2 - colH);

  const sx0 = isTall ? -Math.max(w1, room) / 2 : cx1 - w1 / 2;
  const sx1 = isTall ? Math.max(w1, room) / 2 : cx2 + room / 2;
  const zBoat = zAt(yLabel, cargoSy) + ((rows - 1) * dz) / 2;
  const spread = ((rows - 1) * dz) / 2;
  const mast = { x: mastX, z: 0, h: 1.45 };
  const mastTop = SY * (DECK_Y + mast.h) - SZ * (zBoat + mast.z);
  const box: ScreenBox = { sx0, sx1, sy0: low - 0.05, sy1: Math.max(0.05, mastTop + 0.05) };
  /** A crate's place on the deck (boat frame) when the boat carries n crates. */
  const cellAt = (index: number, n: number) => {
    const per = Math.ceil(n / rows);
    const r = Math.floor(index / per);
    const inRow = r < rows - 1 ? per : n - r * per;
    return { x: ((index % per) - (inRow - 1) / 2) * dx, z: (r - (rows - 1) / 2) * dz };
  };
  const slotX = (index: number, n: number) => cx1 + (index - (n - 1) / 2) * sdx;
  const scenery = { x0: sx0 - 2, x1: sx1 + 2, zTop: zBoat - 1.2 - ((rows - 1) * dz) / 2, zLow: zAt(0, low) + 1 };

  const hull = { len: length, spread, mast, signX, sail: { h: 1.05, w: Math.min(1.5, cols * dx * 0.45), z: -0.22 - spread } };

  return { k, isTall, t, ts, dx, dz, rows, sdx, w1, hull, room, cx1, cx2, yLabel, yPad, signSy, cargoSy, zBoat, lawSy, slotSy, lineSy, plaques, band, box, cellAt, slotX, scenery };
}

export type Plan = ReturnType<typeof makePlan>;
