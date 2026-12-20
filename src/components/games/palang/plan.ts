import * as THREE from "three";
import { flatMap, map, max, min, range } from "lodash-es";
import type { ScreenBox } from "./frame";
import type { Choice } from "./plan-types";
import { GAP, vector } from "./plan-helpers";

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

export const screenY = Math.sqrt(2 / 3);
export const otherSize = 1 / Math.sqrt(3);
/** World height of each kind of in-world text at text scale 1. */
export const SIZE = { cell: 0.3, name: 0.3, head: 0.3, tail: 0.34, plaque: 0.3, sign: 0.32 };
export const MIN_SIZE = 0.3;
export const TEXT_Y = 0.34;
export const HEAD_Y = 0.78;
export const SIGN_Y = 0.34;

/** Widths of the level's texts at text scale 1, and the table's shape. */
export interface Dimensions {
  readonly name: number;
  readonly cell: number;
  readonly head: number;
  readonly plaque: number;
  readonly sign: number;
  /** Houses (columns and list rows). */
  readonly size: number;
  /** Plaques shown at most, and how many columns they stand in. */
  readonly plaques: number;
  readonly columns: number;
  readonly endless: boolean;
}

export function makePlan(dimensions: Dimensions, choice: Choice) {
  const { size, cell, head, endless, columns, plaque, plaques } = dimensions;
  const { textScale, isTall } = choice;
  const houseCount = size;
  const line = (textSize: number) => (textSize * textScale + 0.1) / otherSize;
  const cellWidth = Math.max(isTall ? 0.62 : 0.86, Math.max(cell, head) * textScale + 0.16);
  const rowDepth = Math.max(isTall ? 0.66 : 0.9, line(SIZE.cell));
  const nameWidth = Math.max(0.8, dimensions.name * textScale + 0.24);
  const tailWidth = endless ? Math.max(0.42, SIZE.tail * textScale * 0.7 + 0.12) : 0.1;
  const gridWidth = nameWidth + houseCount * cellWidth + tailWidth;
  const plaqueColumns = columns;
  const plaqueWidth = Math.max(
    1.6,
    plaque * textScale + 0.42,
    (dimensions.sign * textScale + 0.3 - (plaqueColumns - 1) * GAP) / plaqueColumns
  );
  const columnsWidth = plaqueColumns * plaqueWidth + (plaqueColumns - 1) * GAP;
  const gap = 0.7;
  const totalWidth = isTall ? Math.max(gridWidth, columnsWidth) : gridWidth + gap + columnsWidth;
  const x0 = isTall ? -gridWidth / 2 : -totalWidth / 2;
  const nameX = x0 + nameWidth / 2;
  const cellX = (index: number) => x0 + nameWidth + (index + 0.5) * cellWidth;
  const tailX = x0 + nameWidth + houseCount * cellWidth + tailWidth / 2;
  const rowsX = x0 + nameWidth + (houseCount * cellWidth) / 2;

  /** Rows: lists 0 … N − 1, the faded row of the endless kampung, then Ā. */
  const rowZ = (row: number) => rowDepth * (row + 1);
  const ghostZ = rowZ(houseCount);
  const counterZ = rowZ(houseCount + (endless ? 1 : 0)) + 0.22;

  const plaqueDepth = (SIZE.plaque * textScale + 0.22) / otherSize;
  const prow = Math.ceil(plaques / plaqueColumns);
  const columnX = isTall ? 0 : x0 + gridWidth + gap + columnsWidth / 2;
  const signZ = isTall
    ? counterZ + rowDepth * 0.5 + plaqueDepth * 0.8
    : Math.max(rowDepth * 0.7, (counterZ - plaqueDepth * prow) / 2);
  const plaqueX = (plaqueIndex: number) =>
    columnX + ((plaqueIndex % plaqueColumns) - (plaqueColumns - 1) / 2) * (plaqueWidth + GAP);
  const plaqueZ = (plaqueIndex: number) => signZ + plaqueDepth * (Math.floor(plaqueIndex / plaqueColumns) + 1);
  const lastZ = signZ + plaqueDepth * prow + plaqueDepth * 0.4;

  const box = (): ScreenBox => {
    const point = (point: THREE.Vector3, halfWidth = 0, halfHeight = 0) => {
      const otherScreenY = screenY * point.y - otherSize * point.z;
      return [
        { screenX: point.x - halfWidth, screenY: otherScreenY - halfHeight },
        { screenX: point.x + halfWidth, screenY: otherScreenY + halfHeight },
      ];
    };
    const frameHeadPosition = (index: number) =>
      point(vector(cellX(index), HEAD_Y, 0), 0, (SIZE.head * textScale) / 2 + 0.05);
    const points = [
      ...flatMap(range(houseCount), frameHeadPosition),
      ...point(vector(nameX, HEAD_Y, 0), nameWidth / 2, (SIZE.head * textScale) / 2),
      ...point(vector(x0 - 0.08, 0, counterZ + rowDepth * 0.45)),
      ...point(vector(x0 + gridWidth + 0.08, 0, counterZ + rowDepth * 0.45)),
      ...point(vector(columnX, SIGN_Y, signZ), columnsWidth / 2, (SIZE.sign * textScale) / 2),
      ...point(vector(columnX, 0, prow > 0 ? lastZ : signZ + plaqueDepth * 0.5), columnsWidth / 2 + 0.1),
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
    z0: -1.6,
    z1: Math.max(lastZ, counterZ) + 1.4,
  };
  return {
    textScale,
    isTall,
    houseCount,
    cellWidth,
    rowDepth,
    nameW: nameWidth,
    tailW: tailWidth,
    gridW: gridWidth,
    plaqueWidth,
    columnsWidth,
    plaqueDepth,
    x0,
    nameX,
    cellX,
    tailX,
    rowsX,
    rowZ,
    ghostZ,
    counterZ,
    columnX,
    signZ,
    plaqueX,
    plaqueZ,
    box: otherBox,
    scenery,
    endless,
  };
}

export type Plan = ReturnType<typeof makePlan>;
