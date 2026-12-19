import { clamp, flatMap, map, max, min, reduce, sortBy, sum } from "lodash-es";
import type { ScreenBox } from "./frame";

/**
 * Where everything stands on the riverbank (site frame). The site group is
 * turned 45°, so local x runs straight across the screen and a point at
 * height y and depth z shows at sy = SY·y − SZ·z. Kak Ros' board stands on
 * the far bank (back), the river runs between, the cannon row lies on the
 * near bank with Iman walking behind the breeches, and the firing sheet
 * with its planks stands in front (tall canvases) or beside the row (wide).
 */

export const SY = Math.sqrt(2 / 3);
export const SZ = 1 / Math.sqrt(3);
/** World height of each kind of in-world text at text scale 1. */
export const SIZE = { num: 0.28, val: 0.28, lamp: 0.26, head: 0.26, title: 0.26, big: 0.34, sub: 0.26, button: 0.28 };
export const MIN_SIZE = 0.26;
export const CANNON_Z = -0.15;
/** Where Iman walks, behind the breeches, at cannon scale 1. */
const IMAN_Z = 0.95;
export const PLANK = { h: 0.2, d: 0.5 };
const GAP = 0.3;

/** Widths of the level's texts at text scale 1, and the sizes of its pieces. */
export interface Dims {
  readonly w: number;
  readonly rows: number;
  readonly head: number;
  readonly num: number;
  /** Widest value above a cannon (0: no values in this level). */
  readonly val: number;
  readonly board: number;
  /** Widths of the plank texts, per round. */
  readonly planks: number[][];
}

export interface PlanChoice {
  readonly k: number;
  /** The sheet stands beside the row (wide canvases) instead of in front. */
  readonly isBeside: boolean;
  /** Tall canvases: no title line on the sheet, lamp rows closer together. */
  readonly isCompact: boolean;
}

export interface PlankSpot {
  readonly x: number;
  readonly z: number;
  readonly w: number;
}

const syOf = (y: number, z: number) => SY * y - SZ * z;

/** Greedy rows of plank indices that fit in `avail`. */
const wrap = (widths: number[], avail: number) =>
  reduce(
    widths,
    (rows: number[][], width, index) => {
      const last = rows[rows.length - 1];
      const used = last ? sum(map(last, (j) => widths[j] + GAP)) : Infinity;
      return last && used + width <= avail ? [...rows.slice(0, -1), [...last, index]] : [...rows, [index]];
    },
    []
  );

export function makePlan(dimensions: Dims, planChoice: PlanChoice) {
  const { rows, head, board } = dimensions;
  const { k, isBeside, isCompact } = planChoice;
  const h = (s: number) => (s * k) / SY;
  const dx = Math.max(1.05, dimensions.num * k + 0.2, dimensions.val * k + 0.2, SIZE.lamp * k * 1.3 + 0.1);
  const slotX = (index: number) => (index - (dimensions.w - 1) / 2) * dx;
  const rowX0 = slotX(0) - dx / 2;
  const rowX1 = slotX(dimensions.w) + dx / 2;
  // Cannons and Iman grow with the slot when the text is large (phones), so they stay readable.
  const cg = clamp((dx - 0.1) / 0.95, 1, 1.8);
  const imanZ = CANNON_Z + (IMAN_Z - CANNON_Z) * cg;
  const numY = 1.0 * cg + h(SIZE.num) / 2;
  const valY = numY + h(SIZE.num) / 2 + 0.1 / SY + h(SIZE.val) / 2;
  const labelTop = dimensions.val > 0 ? syOf(valY, CANNON_Z) + (SIZE.val * k) / 2 : syOf(numY, CANNON_Z) + (SIZE.num * k) / 2;

  const rowH = Math.max(0.5, (SIZE.lamp * k * (isCompact ? 1.1 : 1.25) + 0.1) / SY);
  const lampR = Math.min(dx * 0.42, Math.max(0.22, SIZE.lamp * k * 0.62));
  const gy0 = 0.3 + rowH / 2;
  const rowY = (r: number) => gy0 + (rows - 1 - r) * rowH;
  const colHeadY = gy0 + rows * rowH;
  const gridTop = colHeadY + rowH / 2;
  const bank = CANNON_Z - 0.75 * cg;
  const gridZ = Math.min(bank - 1.8, -(labelTop + 0.25 - SY * 0.1) / SZ);
  const headW = head * k + 0.3;
  const headX = rowX0 - headW / 2 - 0.05;
  const gridX0 = rowX0 - headW - 0.15;

  const lineH = isCompact ? [h(SIZE.sub), h(SIZE.big)] : [h(SIZE.sub), h(SIZE.big), h(SIZE.title)];
  const lineY = map(lineH, (lh, index) => 0.3 + sum(lineH.slice(0, index)) + (index * 0.12) / SY + lh / 2);
  const boardH = 0.3 + sum(lineH) + ((lineH.length - 1) * 0.12) / SY + 0.15;
  const boardW = Math.max(3, board * k + 0.6);
  const widths = map(dimensions.planks, (set) => map(set, (t) => Math.max(1.3, t * k + 0.45)));
  const colW = isBeside ? Math.max(boardW, max(flatMap(widths)) ?? 0) : Math.max(rowX1 - rowX0, boardW);
  const boardX = isBeside ? rowX1 + 0.7 + colW / 2 : (rowX0 + rowX1) / 2;
  const boardZ = isBeside ? imanZ : Math.max(imanZ + 0.7, (SY * boardH + SZ * (imanZ + 0.25 * cg) + 0.15) / SZ);

  const plY = PLANK.h + 0.1 + h(SIZE.button) / 2;
  const subBottom = syOf(lineY[0], boardZ) - (SIZE.sub * k) / 2;
  const plankZ0 = Math.max(boardZ + 0.55, (SY * plY + (SIZE.button * k) / 2 - subBottom + 0.15) / SZ);
  const rowStep = Math.max(PLANK.d + 0.3, (SIZE.button * k + 0.22) / SZ);
  const layoutSet = (ws: number[]): PlankSpot[] => {
    const spots = flatMap(wrap(ws, colW), (idxs, r) => {
      const total = sum(map(idxs, (index) => ws[index])) + GAP * (idxs.length - 1);
      return map(idxs, (ownIndex, index) => {
        const before = sum(map(idxs.slice(0, index), (index) => ws[index] + GAP));
        return { i: ownIndex, spot: { x: boardX - total / 2 + before + ws[ownIndex] / 2, z: plankZ0 + r * rowStep, w: ws[ownIndex] } };
      });
    });
    return map(sortBy(spots, "i"), "spot");
  };
  const planks = map(widths, layoutSet);

  const box = (): ScreenBox => {
    const rect = (x0: number, x1: number, sy0: number, sy1: number) => [
      { sx: x0, sy: sy0 },
      { sx: x1, sy: sy1 },
    ];
    const pts = [
      ...rect(gridX0, rowX1, syOf(0.1, gridZ), syOf(gridTop, gridZ)),
      ...rect(rowX0, rowX1, -SZ * (imanZ + 0.3 * cg), labelTop),
      ...rect(boardX - boardW / 2, boardX + boardW / 2, syOf(0, boardZ + 0.1), syOf(boardH, boardZ)),
      ...flatMap(flatMap(planks), ({ x, w, z }) => rect(x - w / 2, x + w / 2, syOf(0, z + PLANK.d / 2), syOf(plY, z) + (SIZE.button * k) / 2)),
    ];
    return { sx0: min(map(pts, "sx")) ?? -5, sx1: max(map(pts, "sx")) ?? 5, sy0: min(map(pts, "sy")) ?? -3, sy1: max(map(pts, "sy")) ?? 3 };
  };

  const otherBox = box();
  const nearZ = max(map(flatMap(planks), "z")) ?? boardZ;
  const scenery = { x0: otherBox.sx0 - 2.5, x1: otherBox.sx1 + 2.5, bank, farBank: gridZ + 0.6, z0: gridZ - 1.6, z1: nearZ + 2 };
  return { k, isBeside, isCompact, cg, imanZ, w: dimensions.w, rows, dx, slotX, rowX0, rowX1, numY, valY, rowH, lampR, rowY, colHeadY, gridTop, gridZ, headX, gridX0, lineY, boardH, boardW, boardX, boardZ, plY, planks, box: otherBox, scenery };
}

export type Plan = ReturnType<typeof makePlan>;
