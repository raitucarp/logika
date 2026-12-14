import * as THREE from "three";
import { flatMap, map, max, min, range } from "lodash-es";
import type { ScreenBox } from "./frame";

/**
 * Where everything stands on the kolintang stage. The site group is turned
 * 45°, so local x runs straight across the screen and a point at height y
 * and depth z shows at sy = SY·y − SZ·z. Rio's songbook lies as an array:
 * the beat numbers across the top, one card per row (its name on the left,
 * "…" on the right because every song goes on), a faded row below because
 * the book goes on too, and the counter-card in front. The plaques (choices
 * or answers) with their sign stand beside the array on wide canvases and
 * below it on tall ones.
 */

export const SY = Math.sqrt(2 / 3);
export const SZ = 1 / Math.sqrt(3);
/** World height of each kind of in-world text at text scale 1. */
export const SIZE = { cell: 0.3, name: 0.3, head: 0.28, tail: 0.34, plaque: 0.32, sign: 0.32 };
export const MIN_SIZE = 0.28;
export const BAR = { low: 0.07, high: 0.19 };
export const TEXT_Y = 0.36;
export const HEAD_Y = 0.36;
export const SIGN_Y = 0.34;

/** Widths of the level's texts at text scale 1, and the window's shape. */
export interface Dims {
  name: number;
  cell: number;
  head: number;
  plaque: number;
  sign: number;
  /** Lanes (cards and beats) in the window. */
  size: number;
  /** Plaques shown at most. */
  plaques: number;
}

const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export function makePlan(d: Dims, c: { k: number; tall: boolean }) {
  const { k, tall } = c;
  const N = d.size;
  /** Depth that keeps a line of text of this size clear of the next one on screen. */
  const line = (s: number) => (s * k + 0.08) / SZ;
  const cw = Math.max(tall ? 0.5 : 0.86, Math.max(d.cell, d.head) * k + 0.14);
  const rd = Math.max(tall ? 0.6 : 0.92, line(SIZE.cell));
  const nameW = Math.max(0.7, d.name * k + 0.24);
  const tailW = Math.max(0.42, SIZE.tail * k * 0.7 + 0.12);
  const gridW = nameW + N * cw + tailW;
  const plaqueW = Math.max(1.5, d.plaque * k + 0.42, d.sign * k + 0.3);
  const gap = 0.7;
  const totalW = tall ? Math.max(gridW, plaqueW) : gridW + gap + plaqueW;
  const x0 = tall ? -gridW / 2 : -totalW / 2;
  const nameX = x0 + nameW / 2;
  const cellX = (j: number) => x0 + nameW + (j + 0.5) * cw;
  const tailX = x0 + nameW + N * cw + tailW / 2;
  const rowsX = x0 + nameW + (N * cw) / 2;

  /** Rows: cards 0 … N − 1, then the faded row N (the book goes on), then the counter-card. */
  const rowZ = (r: number) => rd * (r + 1);
  const counterZ = rowZ(N + 1) + 0.22;

  const pd = (SIZE.plaque * k + 0.22) / SZ;
  const colX = tall ? 0 : x0 + gridW + gap + plaqueW / 2;
  const signZ = tall ? counterZ + rd * 0.5 + pd * 0.8 : Math.max(rd * 0.7, (counterZ - pd * d.plaques) / 2);
  const plaqueZ = (m: number) => signZ + pd * (m + 1);
  const lastZ = plaqueZ(d.plaques - 1) + pd * 0.4;

  const box = (): ScreenBox => {
    const pt = (p: THREE.Vector3, hw = 0, hh = 0) => {
      const sy = SY * p.y - SZ * p.z;
      return [
        { sx: p.x - hw, sy: sy - hh },
        { sx: p.x + hw, sy: sy + hh },
      ];
    };
    const pts = [
      ...flatMap(range(N), (j) => pt(v3(cellX(j), HEAD_Y, 0), 0, (SIZE.head * k) / 2)),
      ...pt(v3(nameX, HEAD_Y, 0), nameW / 2, (SIZE.name * k) / 2),
      ...pt(v3(x0 - 0.08, 0, counterZ + rd * 0.45)),
      ...pt(v3(x0 + gridW + 0.08, 0, counterZ + rd * 0.45)),
      ...pt(v3(colX, SIGN_Y, signZ), plaqueW / 2, (SIZE.sign * k) / 2),
      ...pt(v3(colX, 0, lastZ), plaqueW / 2 + 0.1),
    ];
    return { sx0: min(map(pts, "sx")) ?? -5, sx1: max(map(pts, "sx")) ?? 5, sy0: min(map(pts, "sy")) ?? -3, sy1: max(map(pts, "sy")) ?? 3 };
  };

  const b = box();
  const scenery = { x0: b.sx0 - 1.4, x1: b.sx1 + 1.4, z0: -1.4, z1: Math.max(lastZ, counterZ) + 1.4 };
  return { k, tall, N, cw, rd, nameW, tailW, gridW, plaqueW, pd, x0, nameX, cellX, tailX, rowsX, rowZ, counterZ, colX, signZ, plaqueZ, box: b, scenery };
}

export type Plan = ReturnType<typeof makePlan>;
