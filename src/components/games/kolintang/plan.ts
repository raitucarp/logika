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

export const screenY = Math.sqrt(2 / 3);
export const otherSize = 1 / Math.sqrt(3);
/** World height of each kind of in-world text at text scale 1. */
export const SIZE = { cell: 0.3, name: 0.3, head: 0.28, tail: 0.34, plaque: 0.32, sign: 0.32 };
export const MIN_SIZE = 0.28;
export const BAR = { low: 0.07, high: 0.19 };
export const TEXT_Y = 0.36;
export const HEAD_Y = 0.36;
export const SIGN_Y = 0.34;

/** Widths of the level's texts at text scale 1, and the window's shape. */
export interface Dimensions {
  readonly name: number;
  readonly cell: number;
  readonly head: number;
  readonly plaque: number;
  readonly sign: number;
  /** Lanes (cards and beats) in the window. */
  readonly size: number;
  /** Plaques shown at most. */
  readonly plaques: number;
}

const makeVector = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

interface PlanChoice {
  readonly textScale: number;
  readonly isTall: boolean;
}

export function makePlan(dimensions: Dimensions, planChoice: PlanChoice) {
  const { size, cell, head, plaque, plaques } = dimensions;
  const { textScale, isTall } = planChoice;
  const windowSize = size;
  /** Depth that keeps a line of text of this size clear of the next one on screen. */
  const line = (textSize: number) => (textSize * textScale + 0.08) / otherSize;
  const cellWidth = Math.max(isTall ? 0.5 : 0.86, Math.max(cell, head) * textScale + 0.14);
  const rowDepth = Math.max(isTall ? 0.6 : 0.92, line(SIZE.cell));
  const nameWidth = Math.max(0.7, dimensions.name * textScale + 0.24);
  const tailWidth = Math.max(0.42, SIZE.tail * textScale * 0.7 + 0.12);
  const gridWidth = nameWidth + windowSize * cellWidth + tailWidth;
  const plaqueWidth = Math.max(1.5, plaque * textScale + 0.42, dimensions.sign * textScale + 0.3);
  const gap = 0.7;
  const totalWidth = isTall ? Math.max(gridWidth, plaqueWidth) : gridWidth + gap + plaqueWidth;
  const x0 = isTall ? -gridWidth / 2 : -totalWidth / 2;
  const nameX = x0 + nameWidth / 2;
  const cellX = (index: number) => x0 + nameWidth + (index + 0.5) * cellWidth;
  const tailX = x0 + nameWidth + windowSize * cellWidth + tailWidth / 2;
  const rowsX = x0 + nameWidth + (windowSize * cellWidth) / 2;

  /** Rows: cards 0 … N − 1, then the faded row N (the book goes on), then the counter-card. */
  const rowZ = (rowIndex: number) => rowDepth * (rowIndex + 1);
  const counterZ = rowZ(windowSize + 1) + 0.22;

  const plaqueDepth = (SIZE.plaque * textScale + 0.22) / otherSize;
  const columnX = isTall ? 0 : x0 + gridWidth + gap + plaqueWidth / 2;
  const signZ = isTall
    ? counterZ + rowDepth * 0.5 + plaqueDepth * 0.8
    : Math.max(rowDepth * 0.7, (counterZ - plaqueDepth * plaques) / 2);
  const plaqueZ = (plaqueIndex: number) => signZ + plaqueDepth * (plaqueIndex + 1);
  const lastZ = plaqueZ(plaques - 1) + plaqueDepth * 0.4;

  const box = (): ScreenBox => {
    const point = (point: THREE.Vector3, halfWidth = 0, halfHeight = 0) => {
      const otherScreenY = screenY * point.y - otherSize * point.z;
      return [
        { screenX: point.x - halfWidth, screenY: otherScreenY - halfHeight },
        { screenX: point.x + halfWidth, screenY: otherScreenY + halfHeight },
      ];
    };
    const frameHeadPosition = (index: number) =>
      point(makeVector(cellX(index), HEAD_Y, 0), 0, (SIZE.head * textScale) / 2);
    const points = [
      ...flatMap(range(windowSize), frameHeadPosition),
      ...point(makeVector(nameX, HEAD_Y, 0), nameWidth / 2, (SIZE.name * textScale) / 2),
      ...point(makeVector(x0 - 0.08, 0, counterZ + rowDepth * 0.45)),
      ...point(makeVector(x0 + gridWidth + 0.08, 0, counterZ + rowDepth * 0.45)),
      ...point(makeVector(columnX, SIGN_Y, signZ), plaqueWidth / 2, (SIZE.sign * textScale) / 2),
      ...point(makeVector(columnX, 0, lastZ), plaqueWidth / 2 + 0.1),
    ];
    return {
      screenX0: min(map(points, "screenX")) ?? -5,
      screenX1: max(map(points, "screenX")) ?? 5,
      screenY0: min(map(points, "screenY")) ?? -3,
      screenY1: max(map(points, "screenY")) ?? 3,
    };
  };

  const otherBox = box();
  const scenery = {
    x0: otherBox.screenX0 - 1.4,
    x1: otherBox.screenX1 + 1.4,
    z0: -1.4,
    z1: Math.max(lastZ, counterZ) + 1.4,
  };
  return {
    textScale,
    isTall,
    windowSize,
    cellWidth,
    rowDepth,
    nameW: nameWidth,
    tailW: tailWidth,
    gridW: gridWidth,
    plaqueWidth,
    plaqueDepth,
    x0,
    nameX,
    cellX,
    tailX,
    rowsX,
    rowZ,
    counterZ,
    columnX,
    signZ,
    plaqueZ,
    box: otherBox,
    scenery,
  };
}

export type Plan = ReturnType<typeof makePlan>;
