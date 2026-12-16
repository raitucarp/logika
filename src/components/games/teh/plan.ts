import { max, min } from "lodash-es";
import type { ScreenBox } from "./frame";
import type { Pair, Spec } from "./types";

/**
 * Where everything stands in the garden (site frame). The site group is
 * turned 45°, so local x runs straight across the screen and a point at
 * height y and depth z shows at sy = SY·y − SZ·z. A bush ⟨a, b⟩ stands at
 * x = a·GX, z = −b·GZ: leaves to the right, water up the slope, the ravine
 * (water 0) across the middle and the factory at the origin. The rows are
 * spaced wider than the columns so the slope reads almost square on screen.
 * Daun numbers run under the front row, air numbers up the left side; the
 * order board stands to the right on wide canvases and below on tall ones.
 */

export const SY = Math.sqrt(2 / 3);
export const SZ = 1 / Math.sqrt(3);
export const GX = 1;
export const GZ = 1.5;
/** World height of each kind of in-world text at text scale 1. */
export const SIZE = { axis: 0.3, sign: 0.3, hover: 0.32, title: 0.3, order: 0.38, next: 0.28, bound: 0.28 };
export const MIN_SIZE = 0.28;
/** Height of the number labels and signs above the ground. */
const LABEL_Y = 0.25;

export const posOf = (p: Pair) => ({ x: p[0] * GX, z: -p[1] * GZ });

/** Widths of the level's texts at text scale 1. */
export interface Dims {
  axisNum: number;
  leaves: number;
  water: number;
  ravine: number;
  title: number;
  order: number;
  next: number;
}

export interface Spot {
  x: number;
  z: number;
  y: number;
}

export interface Plan {
  k: number;
  tall: boolean;
  box: ScreenBox;
  /** Every how many columns a daun number is written (2 when the numbers would touch). */
  every: number;
  front: Spot;
  left: Spot;
  leaves: Spot;
  water: Spot;
  /** The ravine sign (wide canvases only). */
  ravine: Spot | null;
  /** The board: title, order and next line, top to bottom. */
  board: { title: Spot; order: Spot; next: Spot; width: number };
}

/** Heights (sprite centres) that stack texts of screen heights `hs`, bottom first, with gap `g`. */
const stack = (y0: number, hs: number[], g: number) =>
  hs.reduce((ys: number[], h, i) => [...ys, i === 0 ? y0 : ys[i - 1] + (hs[i - 1] / 2 + g + h / 2) / SY], []);

export function makePlan(spec: Spec, d: Dims, k: number, tall: boolean): Plan {
  const [a0, a1] = spec.window.a;
  const [b0, b1] = spec.window.b;
  const s = SIZE.axis * k;
  const front: Spot = { x: 0, z: b0 === 0 ? 0.55 : -b0 * GZ + 0.95, y: LABEL_Y };
  const left: Spot = { x: a0 * GX - 0.55 - (d.axisNum * k) / 2, z: 0, y: LABEL_Y };
  const leaves: Spot = { x: ((a0 + a1) / 2) * GX, z: front.z + (s / 2 + 0.12 + (SIZE.sign * k) / 2) / SZ, y: LABEL_Y };
  const water: Spot = { x: left.x + ((d.water - d.axisNum) * k) / 2, z: -(b1 + 0.75) * GZ, y: LABEL_Y };
  const xR = a1 * GX + 0.5;
  const ravine = tall ? null : { x: xR + 0.25 + (d.ravine * k) / 2, z: 0, y: LABEL_Y };
  const syOf = (p: Spot) => SY * p.y - SZ * p.z;
  const hs = [SIZE.next * k, SIZE.order * k, SIZE.title * k];
  const [yN, yO, yT] = stack(0.35, hs, 0.1 * k);
  const wB = (max([d.title, d.order, d.next]) ?? 1) * k;
  const latticeTop = SY * 0.9 + SZ * b1 * GZ + 0.2;
  const bottomOfFront = syOf(leaves) - (SIZE.sign * k) / 2;
  const boardMid = (SY * (yN + yT)) / 2 + (hs[2] / 2 - hs[0] / 2) / 2;
  const zWide = (boardMid - (latticeTop + bottomOfFront) / 2) / SZ;
  const zTall = (SY * yT + hs[2] / 2 - bottomOfFront + 0.3) / SZ;
  const bx = tall ? ((a0 + a1) / 2) * GX : Math.max(xR, ravine ? ravine.x + (d.ravine * k) / 2 : xR) + 0.5 + wB / 2;
  const bz = tall ? zTall : zWide;
  const board = { title: { x: bx, z: bz, y: yT }, order: { x: bx, z: bz, y: yO }, next: { x: bx, z: bz, y: yN }, width: wB };
  /** The lowest of the bottom line and the front of the board's plinth. */
  const boardBottom = Math.min(SY * yN - SZ * bz - hs[0] / 2, -SZ * (bz + 0.5) - SY * 0.25);
  const boardTop = SY * yT - SZ * bz + hs[2] / 2;
  const box: ScreenBox = {
    sx0: min([left.x - (d.axisNum * k) / 2, water.x - (d.water * k) / 2, tall ? bx - wB / 2 : Infinity]) ?? 0,
    sx1: max([xR, ravine ? ravine.x + (d.ravine * k) / 2 : xR, tall ? bx + wB / 2 : bx + wB / 2]) ?? 0,
    sy0: min([bottomOfFront, boardBottom]) ?? 0,
    sy1: max([latticeTop + SIZE.hover * k, syOf(water) + (SIZE.sign * k) / 2, boardTop]) ?? 0,
  };
  return { k, tall, box, every: d.axisNum * k > 0.86 * GX ? 2 : 1, front, left, leaves, water, ravine, board };
}
