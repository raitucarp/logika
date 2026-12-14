import * as THREE from "three";
import { flatMap, map, max, min } from "lodash-es";
import type { ScreenBox } from "./frame";

/**
 * Where everything stands in the site frame. The site group is turned 45°,
 * so local x runs straight across the screen and a point at height y and
 * depth z shows at sy = SY·y − SZ·z. The dancers kneel in one row at the
 * back, the mats lie in a row in front; the board stands right of the rows
 * (or below them), its Tolak and Tepuk buttons in front of it. On tall
 * canvases (and crowded rows) names and mat labels alternate in two tiers.
 */

export const SY = Math.sqrt(2 / 3);
export const SZ = 1 / Math.sqrt(3);
/** World height of each kind of in-world text at text scale 1. */
export const SIZE = { name: 0.3, mat: 0.3, chip: 0.28, title: 0.42, line: 0.32, button: 0.34, dots: 0.42 };
export const MIN_SIZE = 0.28;
const DANCER_Z = -1.5;
const MAT_Z = 1.3;
const FIGURE = 1.0;
const MAT = { w: 0.92, d: 0.78 };
export const BUTTON_D = 0.72;

/** Widths of the level's texts at text scale 1, and the largest rows. */
export interface Dims {
  name: number;
  mat: number;
  board: number;
  button: number;
  dancers: number;
  mats: number;
  endless: boolean;
}

export interface PlanChoice {
  k: number;
  stagger: boolean;
  below: boolean;
}

const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const tier = (i: number, stagger: boolean) => (stagger ? i % 2 : 0);

export function makePlan(d: Dims, c: PlanChoice) {
  const { k, below } = c;
  const label = Math.max(d.name, d.mat) * k + 0.25;
  // Labels alternate in two tiers only when they would not fit side by side.
  const stagger = c.stagger && label > 1.05;
  const dx = stagger ? Math.max(1.05, label / 2 + 0.1) : Math.max(c.stagger ? 1.05 : 1.35, label);
  const h = (s: number) => s * k;
  const slot = (i: number, n: number) => (i - (n - 1) / 2) * dx;
  const dancer = (i: number, n: number) => v3(slot(i, n), 0, DANCER_Z);
  const mat = (j: number, m: number) => v3(slot(j, m), 0, MAT_Z);
  const nameY = (i: number) => FIGURE + 0.12 + h(SIZE.name) / 2 + tier(i, stagger) * (h(SIZE.name) + 0.06) / SY;
  /** Mat label depth below its mat (lower on screen), by tier. */
  const labelDz = (j: number) => MAT.d / 2 + (0.08 + h(SIZE.mat) / 2 + tier(j, stagger) * (h(SIZE.mat) + 0.06)) / SZ;
  const chipY = 0.32 + h(SIZE.chip) / 2;
  const dotsDx = 0.85 * dx;
  const nMax = Math.max(d.dancers, d.mats);
  const half = ((nMax - 1) / 2) * dx + MAT.w / 2 + (d.endless ? dotsDx : 0);

  const buttonW = Math.max(1.3, d.button * k + 0.35);
  const textW = d.board * k;
  const boardW = Math.max(2.6, textW + 0.6, 2 * buttonW + 0.3);
  const lineY = map([0, 1, 2], (i) => 0.62 + (2 - i) * (h(SIZE.line) + 0.12) + (i === 0 ? 0.06 : 0));
  const top = lineY[0] + h(SIZE.title) / 2;
  const labelsLow = -SZ * (MAT_Z + labelDz(stagger ? 1 : 0)) - h(SIZE.mat) / 2;
  // Below: the board's top line sits under the lowest mat label on screen.
  const boardZ = below ? Math.max(MAT_Z + labelDz(1) + 0.9, (SY * top - labelsLow + 0.25) / SZ) : -0.2;
  const board = v3(below ? 0 : half + 0.75 + boardW / 2, 0, boardZ);
  const buttonZ = board.z + 0.45 + BUTTON_D / 2 + 0.55;
  const tolak = v3(board.x - buttonW / 2 - 0.15, 0, buttonZ);
  const tepuk = v3(board.x + buttonW / 2 + 0.15, 0, buttonZ);
  const signY = 0.5 + h(SIZE.button) / 2;

  /** Screen rectangles of everything the camera must keep in view (the widest rows of the level). */
  const box = (): ScreenBox => {
    const pt = (p: THREE.Vector3, hw = 0, hh = 0) => {
      const sx = p.x;
      const sy = SY * p.y - SZ * p.z;
      return [
        { sx: sx - hw, sy: sy - hh },
        { sx: sx + hw, sy: sy + hh },
      ];
    };
    const ends = [-1, 1];
    const pts = [
      ...flatMap(ends, (e) => pt(v3(e * half, FIGURE, DANCER_Z), 0.4, 0.3)),
      ...flatMap(ends, (e) => pt(v3(e * (half - MAT.w / 2), nameY(1), DANCER_Z), h(d.name) / 2, h(SIZE.name) / 2)),
      ...flatMap(ends, (e) => pt(v3(e * (half - MAT.w / 2), 0, MAT_Z + labelDz(1)), h(d.mat) / 2, h(SIZE.mat) / 2)),
      ...flatMap(ends, (e) => pt(v3(board.x + (e * boardW) / 2, 0, board.z + 0.45))),
      ...pt(v3(board.x, lineY[0], board.z), textW / 2, h(SIZE.title) / 2),
      ...flatMap([tolak, tepuk], (b) => [...pt(v3(b.x, 0, b.z + BUTTON_D / 2), buttonW / 2), ...pt(v3(b.x, signY, b.z), buttonW / 2, h(SIZE.button) / 2)]),
    ];
    return { sx0: min(map(pts, "sx")) ?? -5, sx1: max(map(pts, "sx")) ?? 5, sy0: min(map(pts, "sy")) ?? -3, sy1: max(map(pts, "sy")) ?? 3 };
  };

  const scenery = { x0: -half - 1.4, x1: (below ? half : board.x + boardW / 2) + 1.4, z0: DANCER_Z - 1.6, z1: Math.max(buttonZ, MAT_Z + labelDz(1)) + 1.1 };
  return { ...c, stagger, dx, dancer, mat, nameY, labelDz, chipY, dotsDx, board, boardW, lineY, tolak, tepuk, buttonW, signY, scenery, box: box() };
}

export type Plan = ReturnType<typeof makePlan>;
export { MAT, DANCER_Z, MAT_Z };
