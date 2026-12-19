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
  readonly name: number;
  readonly mat: number;
  readonly board: number;
  readonly button: number;
  readonly dancers: number;
  readonly mats: number;
  readonly endless: boolean;
}

export interface PlanChoice {
  readonly k: number;
  readonly isStagger: boolean;
  readonly isBelow: boolean;
}

const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const tier = (index: number, isStagger: boolean) => (isStagger ? index % 2 : 0);

export function makePlan(dimensions: Dims, planChoice: PlanChoice) {
  const { name, endless, button } = dimensions;
  const { k, isBelow } = planChoice;
  const label = Math.max(name, dimensions.mat) * k + 0.25;
  // Labels alternate in two tiers only when they would not fit side by side.
  const isStagger = planChoice.isStagger && label > 1.05;
  const dx = isStagger ? Math.max(1.05, label / 2 + 0.1) : Math.max(planChoice.isStagger ? 1.05 : 1.35, label);
  const h = (s: number) => s * k;
  const slot = (index: number, n: number) => (index - (n - 1) / 2) * dx;
  const dancer = (index: number, n: number) => v3(slot(index, n), 0, DANCER_Z);
  const mat = (j: number, m: number) => v3(slot(j, m), 0, MAT_Z);
  const nameY = (index: number) => FIGURE + 0.12 + h(SIZE.name) / 2 + tier(index, isStagger) * (h(SIZE.name) + 0.06) / SY;
  /** Mat label depth below its mat (lower on screen), by tier. */
  const labelDz = (j: number) => MAT.d / 2 + (0.08 + h(SIZE.mat) / 2 + tier(j, isStagger) * (h(SIZE.mat) + 0.06)) / SZ;
  const chipY = 0.32 + h(SIZE.chip) / 2;
  const dotsDx = 0.85 * dx;
  const nMax = Math.max(dimensions.dancers, dimensions.mats);
  const half = ((nMax - 1) / 2) * dx + MAT.w / 2 + (endless ? dotsDx : 0);

  const buttonW = Math.max(1.3, button * k + 0.35);
  const textW = dimensions.board * k;
  const boardW = Math.max(2.6, textW + 0.6, 2 * buttonW + 0.3);
  const lineY = map([0, 1, 2], (index) => 0.62 + (2 - index) * (h(SIZE.line) + 0.12) + (index === 0 ? 0.06 : 0));
  const top = lineY[0] + h(SIZE.title) / 2;
  const labelsLow = -SZ * (MAT_Z + labelDz(isStagger ? 1 : 0)) - h(SIZE.mat) / 2;
  // Below: the board's top line sits under the lowest mat label on screen.
  const boardZ = isBelow ? Math.max(MAT_Z + labelDz(1) + 0.9, (SY * top - labelsLow + 0.25) / SZ) : -0.2;
  const board = v3(isBelow ? 0 : half + 0.75 + boardW / 2, 0, boardZ);
  const buttonZ = board.z + 0.45 + BUTTON_D / 2 + 0.55;
  const tolak = v3(board.x - buttonW / 2 - 0.15, 0, buttonZ);
  const tepuk = v3(board.x + buttonW / 2 + 0.15, 0, buttonZ);
  const signY = 0.5 + h(SIZE.button) / 2;

  /** Screen rectangles of everything the camera must keep in view (the widest rows of the level). */
  const box = (): ScreenBox => {
    const pt = (point: THREE.Vector3, hw = 0, hh = 0) => {
      const sx = point.x;
      const sy = SY * point.y - SZ * point.z;
      return [
        { sx: sx - hw, sy: sy - hh },
        { sx: sx + hw, sy: sy + hh },
      ];
    };
    const ends = [-1, 1];
    const pts = [
      ...flatMap(ends, (end) => pt(v3(end * half, FIGURE, DANCER_Z), 0.4, 0.3)),
      ...flatMap(ends, (end) => pt(v3(end * (half - MAT.w / 2), nameY(1), DANCER_Z), h(name) / 2, h(SIZE.name) / 2)),
      ...flatMap(ends, (end) => pt(v3(end * (half - MAT.w / 2), 0, MAT_Z + labelDz(1)), h(dimensions.mat) / 2, h(SIZE.mat) / 2)),
      ...flatMap(ends, (end) => pt(v3(board.x + (end * boardW) / 2, 0, board.z + 0.45))),
      ...pt(v3(board.x, lineY[0], board.z), textW / 2, h(SIZE.title) / 2),
      ...flatMap([tolak, tepuk], ({ x, z }) => [...pt(v3(x, 0, z + BUTTON_D / 2), buttonW / 2), ...pt(v3(x, signY, z), buttonW / 2, h(SIZE.button) / 2)]),
    ];
    return { sx0: min(map(pts, "sx")) ?? -5, sx1: max(map(pts, "sx")) ?? 5, sy0: min(map(pts, "sy")) ?? -3, sy1: max(map(pts, "sy")) ?? 3 };
  };

  const scenery = { x0: -half - 1.4, x1: (isBelow ? half : board.x + boardW / 2) + 1.4, z0: DANCER_Z - 1.6, z1: Math.max(buttonZ, MAT_Z + labelDz(1)) + 1.1 };
  return { ...planChoice, isStagger, dx, dancer, mat, nameY, labelDz, chipY, dotsDx, board, boardW, lineY, tolak, tepuk, buttonW, signY, scenery, box: box() };
}

export type Plan = ReturnType<typeof makePlan>;
export { MAT, DANCER_Z, MAT_Z };
