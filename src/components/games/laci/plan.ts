import * as THREE from "three";
import { flatMap, map, max, min, sum } from "lodash-es";
import type { ScreenBox } from "./frame";

/**
 * Where everything stands in the shop frame. The site group is turned 45°,
 * so local x runs straight across the screen and a point at height y and
 * depth z shows at sy = SY·y − SZ·z. The long rack of drawers stands at the
 * back (a window of W drawers with page buttons at both ends), the tray of
 * pairs lies on the counter in front, and the order board with its Aman
 * chest stands beside the tray (wide canvases) or below it (tall ones).
 */

export const SY = Math.sqrt(2 / 3);
export const SZ = 1 / Math.sqrt(3);
/** World height of each kind of in-world text at text scale 1. */
export const SIZE = { num: 0.3, item: 0.27, cell: 0.27, head: 0.26, title: 0.3, big: 0.42, sub: 0.27, button: 0.32, arrow: 0.36 };
export const MIN_SIZE = 0.26;
export const RACK_Z = -1;
export const DRAWER = { h: 0.92, d: 0.7 };
export const BUTTON_D = 0.62;

/** Widths of the level's texts at text scale 1, and the tray's shape. */
export interface Dims {
  item: number;
  num: number;
  cell: number;
  head: number;
  corner: number;
  desk: number;
  arrow: number;
  button: number;
  /** Cells per tray row (empty: no tray). */
  rows: number[];
  /** Column headers above the tray (pairs and fractions). */
  colHeads: boolean;
}

export interface PlanChoice {
  k: number;
  tall: boolean;
  /** Drawers in the visible window (ten on wide canvases, four or five on tall ones). */
  w: number;
}

const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export function makePlan(d: Dims, c: PlanChoice) {
  const { k, tall, w: W } = c;
  const h = (s: number) => (s * k) / SY;
  const dx = Math.max(1, d.item * k + 0.16, d.num * k + 0.16);
  const half = (W * dx) / 2;
  const slotX = (i: number) => (i - (W - 1) / 2) * dx;
  const itemY = DRAWER.h * 0.52;
  const numY = DRAWER.h + 0.08 + h(SIZE.num) / 2;
  const pageW = Math.max(0.75, d.arrow * k + 0.3);
  const pageX = half + 0.15 + pageW / 2;
  const rackFront = RACK_Z + DRAWER.d / 2;
  const itemZ = rackFront + 0.12;
  /** Lowest screen point of the rack: its front edge, or a large drawer label hanging below it. */
  const rackLow = Math.min(-SZ * rackFront, SY * itemY - SZ * itemZ - (SIZE.item * k) / 2);

  const hasTray = d.rows.length > 0;
  const cs = Math.max(0.74, d.cell * k + 0.16, (SIZE.cell * k + 0.1) / SZ);
  const headW = Math.max(0.55, d.head * k + 0.16);
  const cornerD = (SIZE.head * k + 0.14) / SZ;
  const headD = d.colHeads ? Math.max(0.5, (SIZE.head * k + 0.1) / SZ) : 0;
  const nCols = max(d.rows) ?? 0;
  const trayW = hasTray ? Math.max(headW + nCols * cs, d.corner * k + 0.2) : 0;
  const trayZ0 = Math.max(rackFront + 0.4, (0.12 - rackLow) / SZ);
  const trayZ1 = trayZ0 + cornerD + headD + d.rows.length * cs;

  const deskW = Math.max(2.6, d.desk * k + 0.5);
  const lineH = [h(SIZE.sub), h(SIZE.big), h(SIZE.title)];
  const lineY = map(lineH, (lh, i) => 0.36 + sum(lineH.slice(0, i)) + (i * 0.1) / SY + lh / 2);
  const boardH = 0.36 + sum(lineH) + 0.2 / SY + 0.16;
  const buttonW = Math.max(1.4, d.button * k + 0.4);
  const above = (sy: number) => (SY * boardH - sy + 0.2) / SZ;
  const deskZ = tall
    ? Math.max((hasTray ? trayZ1 : rackFront) + 0.6, above(hasTray ? -SZ * trayZ1 : rackLow))
    : Math.max(trayZ0 + 0.3, above(rackLow));
  const bottomW = hasTray && !tall ? trayW + 0.8 + deskW : 0;
  const trayX0 = tall || !hasTray ? -trayW / 2 : -bottomW / 2;
  const deskX = tall || !hasTray ? 0 : trayX0 + trayW + 0.8 + deskW / 2;
  const desk = v3(deskX, 0, deskZ);
  // The chest stands far enough in front that its sign clears the board's lowest line on screen.
  const amanDz = Math.max(0.45 + BUTTON_D / 2, (((SIZE.sub + SIZE.button) * k) / 2 + 0.14) / SZ);
  const aman = v3(deskX, 0, deskZ + amanDz);
  const amanY = 0.34 + h(SIZE.button) / 2;

  const cellX = (col: number) => trayX0 + headW + (col + 0.5) * cs;
  const cellZ = (row: number) => trayZ0 + cornerD + headD + (row + 0.5) * cs;
  const headX = trayX0 + headW / 2;
  const headZ = trayZ0 + cornerD + headD / 2;
  const corner = v3(trayX0 + (d.corner * k) / 2 + 0.1, 0.1, trayZ0 + cornerD / 2);

  /** Screen rectangle of everything the camera must keep in view. */
  const box = (): ScreenBox => {
    const pt = (p: THREE.Vector3, hw = 0, hh = 0) => {
      const sy = SY * p.y - SZ * p.z;
      return [
        { sx: p.x - hw, sy: sy - hh },
        { sx: p.x + hw, sy: sy + hh },
      ];
    };
    const ends = [-pageX - pageW / 2, pageX + pageW / 2];
    const pts = [
      ...flatMap(ends, (x) => [...pt(v3(x, 0, rackFront)), ...pt(v3(x, numY, RACK_Z), 0, (SIZE.num * k) / 2)]),
      ...(hasTray ? flatMap([trayX0, trayX0 + trayW], (x) => [...pt(v3(x, 0, trayZ0)), ...pt(v3(x, 0, trayZ1))]) : []),
      ...flatMap([-1, 1], (e) => [...pt(v3(deskX + (e * deskW) / 2, boardH, deskZ)), ...pt(v3(deskX + (e * buttonW) / 2, 0, aman.z + BUTTON_D / 2))]),
    ];
    return { sx0: min(map(pts, "sx")) ?? -5, sx1: max(map(pts, "sx")) ?? 5, sy0: min(map(pts, "sy")) ?? -3, sy1: max(map(pts, "sy")) ?? 3 };
  };

  const b = box();
  const scenery = {
    x0: Math.min(b.sx0, -pageX - pageW) - 1.2,
    x1: Math.max(b.sx1, pageX + pageW) + 1.2,
    z0: RACK_Z - DRAWER.d / 2 - 0.5,
    z1: Math.max(aman.z + BUTTON_D, hasTray ? trayZ1 : 0) + 1.2,
  };
  return { k, tall, W, dx, slotX, itemY, itemZ, numY, pageW, pageX, cs, headW, cellX, cellZ, headX, headZ, corner, trayX0, trayW, trayZ0, trayZ1, desk, deskW, boardH, lineY, aman, amanY, buttonW, box: b, scenery };
}

export type Plan = ReturnType<typeof makePlan>;
