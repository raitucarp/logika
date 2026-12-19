import * as THREE from "three";
import { flatMap, map, max, min, sum } from "lodash-es";
import type { ScreenBox } from "./frame";

/**
 * Where everything stands on the river bank. The site group is turned 45°,
 * so local x runs straight across the screen and a point at height y and
 * depth z shows at sy = SY·y − SZ·z. The jalur floats at the back (a window
 * of W numbered seats; on wide canvases page rafts at both ends and the bow
 * with Ujang before seat 1), the bank of waiting clans lies in front with
 * Sari's call board and its keypad beside it. Tall canvases have no room for
 * the bank: the board and keypad stand right below the jalur, rowers are
 * answered by typing "suku,urutan", and the keypad turns the pages.
 */

export const SY = Math.sqrt(2 / 3);
export const SZ = 1 / Math.sqrt(3);
/** World height of each kind of in-world text at text scale 1. */
export const SIZE = { num: 0.3, item: 0.27, cell: 0.27, head: 0.26, title: 0.3, big: 0.42, sub: 0.27, key: 0.3, arrow: 0.36 };
export const MIN_SIZE = 0.26;
export const JALUR_Z = -1;
export const HULL = { h: 0.34, d: 0.8 };
export const KEY_COLS = 7;
export const KEY_ROWS = 3;

/** Widths of the level's texts at text scale 1, and the bank's shape. */
export interface Dims {
  readonly item: number;
  readonly num: number;
  readonly cell: number;
  readonly head: number;
  readonly corner: number;
  readonly desk: number;
  readonly arrow: number;
  readonly key: number;
  readonly wideKey: number;
  readonly rows: number;
  readonly cols: number;
}

export interface PlanChoice {
  readonly k: number;
  readonly isTall: boolean;
  /** Seats in the visible window. */
  readonly w: number;
}

const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export function makePlan(dimensions: Dims, planChoice: PlanChoice) {
  const { arrow, cell, head, cols, rows, key, wideKey } = dimensions;
  const { k, isTall, w: W } = planChoice;
  const h = (s: number) => (s * k) / SY;
  const dx = Math.max(1, dimensions.item * k + 0.16, dimensions.num * k + 0.16);
  const half = (W * dx) / 2;
  const slotX = (index: number) => (index - (W - 1) / 2) * dx;
  const numY = 1.22 + h(SIZE.num) / 2;
  const itemY = 0.17;
  const hullFront = JALUR_Z + HULL.d / 2;
  const itemZ = hullFront + 0.06;
  const pageW = Math.max(0.75, arrow * k + 0.3);
  const pageX = half + 1.05 + pageW / 2;
  const bowX = -half - 0.5;
  const jalurLow = Math.min(-SZ * (hullFront + 0.3), SY * itemY - SZ * itemZ - (SIZE.item * k) / 2);

  const cs = Math.max(0.74, cell * k + 0.16, (SIZE.cell * k + 0.1) / SZ);
  const headW = Math.max(0.55, head * k + 0.16);
  const cornerD = (SIZE.head * k + 0.14) / SZ;
  const headD = Math.max(0.5, (SIZE.head * k + 0.1) / SZ);
  const tableW = Math.max(headW + cols * cs, dimensions.corner * k + 0.2);
  const tableZ0 = Math.max(hullFront + 0.9, (0.12 - jalurLow) / SZ);
  const tableZ1 = tableZ0 + cornerD + headD + rows * cs;

  const kw = Math.max(0.62, key * k + 0.2, (wideKey * k + 0.24) / 2);
  const kd = Math.max(0.56, (SIZE.key * k + 0.1) / SZ);
  const deskW = Math.max(2.6, dimensions.desk * k + 0.5, KEY_COLS * kw + 0.3);
  const lineH = [h(SIZE.sub), h(SIZE.big), h(SIZE.title)];
  const lineY = map(lineH, (lh, index) => 0.42 + sum(lineH.slice(0, index)) + (index * 0.1) / SY + lh / 2);
  const boardH = 0.42 + sum(lineH) + 0.2 / SY + 0.16;
  const above = (sy: number) => (SY * boardH - sy + 0.2) / SZ;
  const deskZ = isTall ? Math.max(hullFront + 0.9, above(jalurLow)) : Math.max(tableZ0 + 0.3, above(jalurLow));
  const bottomW = isTall ? 0 : tableW + 0.8 + deskW;
  const tableX0 = -bottomW / 2;
  const deskX = isTall ? 0 : tableX0 + tableW + 0.8 + deskW / 2;
  const desk = v3(deskX, 0, deskZ);
  // The first key row stands far enough in front that its labels clear the board's lowest line on screen.
  const keyZ0 = deskZ + Math.max(0.3 + kd / 2, ((SIZE.key * k) / 2 + 0.08 - 0.2 * SY) / SZ + 0.05);
  const keyX = (col: number, span = 1) => deskX + (col + span / 2 - KEY_COLS / 2) * kw;
  const keyZ = (row: number) => keyZ0 + row * kd;
  const keysZ1 = keyZ(KEY_ROWS - 1) + kd / 2;

  const cellX = (col: number) => tableX0 + headW + (col + 0.5) * cs;
  const cellZ = (row: number) => tableZ0 + cornerD + headD + (row + 0.5) * cs;
  const headX = tableX0 + headW / 2;
  const headZ = tableZ0 + cornerD + headD / 2;
  const corner = v3(tableX0 + (dimensions.corner * k) / 2 + 0.1, 0.1, tableZ0 + cornerD / 2);

  /** Screen rectangle of everything the camera must keep in view. */
  const box = (): ScreenBox => {
    const pt = (point: THREE.Vector3, hh = 0) => {
      const sy = SY * point.y - SZ * point.z;
      return [
        { sx: point.x, sy: sy - hh },
        { sx: point.x, sy: sy + hh },
      ];
    };
    const ends = isTall ? [-half - 0.1, half + 0.1] : [-pageX - pageW / 2, pageX + pageW / 2];
    const pts = [
      ...flatMap(ends, (x) => [...pt(v3(x, 0, hullFront + 0.3)), ...pt(v3(x, numY, JALUR_Z), (SIZE.num * k) / 2)]),
      ...(isTall ? [] : flatMap([tableX0, tableX0 + tableW], (x) => [...pt(v3(x, 0, tableZ0)), ...pt(v3(x, 0, tableZ1))])),
      ...flatMap([-1, 1], (e) => [...pt(v3(deskX + (e * deskW) / 2, boardH, deskZ)), ...pt(v3(deskX + (e * KEY_COLS * kw) / 2, 0, keysZ1))]),
    ];
    return { sx0: min(map(pts, "sx")) ?? -5, sx1: max(map(pts, "sx")) ?? 5, sy0: min(map(pts, "sy")) ?? -3, sy1: max(map(pts, "sy")) ?? 3 };
  };

  const otherBox = box();
  const scenery = {
    x0: Math.min(otherBox.sx0, -pageX - pageW) - 1.4,
    x1: Math.max(otherBox.sx1, pageX + pageW) + 1.4,
    bank: hullFront + 0.35,
    z0: JALUR_Z - 2.4,
    z1: Math.max(keysZ1, isTall ? 0 : tableZ1) + 1.2,
    umar: isTall ? { x: -deskW / 2 - 0.5, z: deskZ + 0.2 } : { x: tableX0 - 0.45, z: tableZ0 + 0.5 },
  };
  return {
    k, isTall, W, isBank: !isTall, dx, slotX, numY, itemY, itemZ, pageW, pageX, bowX, cs, headW, cellX, cellZ, headX, headZ, corner,
    tableX0, tableW, tableZ0, tableZ1, desk, deskW, boardH, lineY, kw, kd, keyX, keyZ, box: otherBox, scenery,
  };
}

export type Plan = ReturnType<typeof makePlan>;
