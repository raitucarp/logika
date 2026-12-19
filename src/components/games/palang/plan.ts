import * as THREE from "three";
import { flatMap, map, max, min, range } from "lodash-es";
import type { ScreenBox } from "./frame";

/**
 * Where everything stands on the kampung square. The site group is turned
 * 45°, so local x runs straight across the screen and a point at height y
 * and depth z shows at sy = SY·y − SZ·z. The guest lists lie as a table: a
 * row of little houses across the top (one column per house), one list
 * g(x) per row (its name on the left), Ā (or D) in front. In the endless
 * kampung every row trails off with "…" and a faded row says "⋮". The
 * plaques (clues, answers, list cards) with their sign stand beside the
 * table on wide canvases and below it on tall ones, in one or two columns.
 */

export const SY = Math.sqrt(2 / 3);
export const SZ = 1 / Math.sqrt(3);
/** World height of each kind of in-world text at text scale 1. */
export const SIZE = { cell: 0.3, name: 0.3, head: 0.3, tail: 0.34, plaque: 0.3, sign: 0.32 };
export const MIN_SIZE = 0.3;
export const TEXT_Y = 0.34;
export const HEAD_Y = 0.78;
export const SIGN_Y = 0.34;
const GAP = 0.2;

/** Widths of the level's texts at text scale 1, and the table's shape. */
export interface Dims {
  readonly name: number;
  readonly cell: number;
  readonly head: number;
  readonly plaque: number;
  readonly sign: number;
  /** Houses (columns and list rows). */
  readonly size: number;
  /** Plaques shown at most, and how many columns they stand in. */
  readonly plaques: number;
  readonly cols: number;
  readonly endless: boolean;
}

const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export function makePlan(dimensions: Dims, c: { readonly k: number; readonly isTall: boolean }) {
  const { size, cell, head, endless, cols, plaque, plaques } = dimensions;
  const { k, isTall } = c;
  const N = size;
  const line = (s: number) => (s * k + 0.1) / SZ;
  const cw = Math.max(isTall ? 0.62 : 0.86, Math.max(cell, head) * k + 0.16);
  const rd = Math.max(isTall ? 0.66 : 0.9, line(SIZE.cell));
  const nameW = Math.max(0.8, dimensions.name * k + 0.24);
  const tailW = endless ? Math.max(0.42, SIZE.tail * k * 0.7 + 0.12) : 0.1;
  const gridW = nameW + N * cw + tailW;
  const pc = cols;
  const plaqueW = Math.max(1.6, plaque * k + 0.42, (dimensions.sign * k + 0.3 - (pc - 1) * GAP) / pc);
  const colsW = pc * plaqueW + (pc - 1) * GAP;
  const gap = 0.7;
  const totalW = isTall ? Math.max(gridW, colsW) : gridW + gap + colsW;
  const x0 = isTall ? -gridW / 2 : -totalW / 2;
  const nameX = x0 + nameW / 2;
  const cellX = (j: number) => x0 + nameW + (j + 0.5) * cw;
  const tailX = x0 + nameW + N * cw + tailW / 2;
  const rowsX = x0 + nameW + (N * cw) / 2;

  /** Rows: lists 0 … N − 1, the faded row of the endless kampung, then Ā. */
  const rowZ = (r: number) => rd * (r + 1);
  const ghostZ = rowZ(N);
  const counterZ = rowZ(N + (endless ? 1 : 0)) + 0.22;

  const pd = (SIZE.plaque * k + 0.22) / SZ;
  const prow = Math.ceil(plaques / pc);
  const colX = isTall ? 0 : x0 + gridW + gap + colsW / 2;
  const signZ = isTall ? counterZ + rd * 0.5 + pd * 0.8 : Math.max(rd * 0.7, (counterZ - pd * prow) / 2);
  const plaqueX = (m: number) => colX + ((m % pc) - (pc - 1) / 2) * (plaqueW + GAP);
  const plaqueZ = (m: number) => signZ + pd * (Math.floor(m / pc) + 1);
  const lastZ = signZ + pd * prow + pd * 0.4;

  const box = (): ScreenBox => {
    const pt = (point: THREE.Vector3, hw = 0, hh = 0) => {
      const sy = SY * point.y - SZ * point.z;
      return [
        { sx: point.x - hw, sy: sy - hh },
        { sx: point.x + hw, sy: sy + hh },
      ];
    };
    const pts = [
      ...flatMap(range(N), (index) => pt(v3(cellX(index), HEAD_Y, 0), 0, (SIZE.head * k) / 2 + 0.05)),
      ...pt(v3(nameX, HEAD_Y, 0), nameW / 2, (SIZE.head * k) / 2),
      ...pt(v3(x0 - 0.08, 0, counterZ + rd * 0.45)),
      ...pt(v3(x0 + gridW + 0.08, 0, counterZ + rd * 0.45)),
      ...pt(v3(colX, SIGN_Y, signZ), colsW / 2, (SIZE.sign * k) / 2),
      ...pt(v3(colX, 0, prow > 0 ? lastZ : signZ + pd * 0.5), colsW / 2 + 0.1),
    ];
    return { sx0: min(map(pts, "sx")) ?? -5, sx1: max(map(pts, "sx")) ?? 5, sy0: min(map(pts, "sy")) ?? -3, sy1: max(map(pts, "sy")) ?? 3 };
  };

  const otherBox = box();
  const scenery = { x0: otherBox.sx0 - 1.4, x1: otherBox.sx1 + 1.4, z0: -1.6, z1: Math.max(lastZ, counterZ) + 1.4 };
  return { k, isTall, N, cw, rd, nameW, tailW, gridW, plaqueW, colsW, pd, x0, nameX, cellX, tailX, rowsX, rowZ, ghostZ, counterZ, colX, signZ, plaqueX, plaqueZ, box: otherBox, scenery, endless };
}

export type Plan = ReturnType<typeof makePlan>;
