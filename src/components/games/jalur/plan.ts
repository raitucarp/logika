import * as THREE from "three";
import { flatMap, map, max, min, sum } from "lodash-es";
import type { ScreenBox } from "./frame";
import { Dimensions, HULL, JALUR_Z, KEY_COLUMNS, KEY_ROWS, PlanChoice, screenY, size, SIZE } from "./plan-sizes";

const makeVector = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export function makePlan(dimensions: Dimensions, planChoice: PlanChoice) {
  const { arrow, cell, head, columns, rows, key, wideKey } = dimensions;
  const { textScale, isTall, visibleSeats } = planChoice;
  const textHeight = (textSize: number) => (textSize * textScale) / screenY;
  const deltaX = Math.max(1, dimensions.item * textScale + 0.16, dimensions.number * textScale + 0.16);
  const half = (visibleSeats * deltaX) / 2;
  const slotX = (index: number) => (index - (visibleSeats - 1) / 2) * deltaX;
  const numberY = 1.22 + textHeight(SIZE.number) / 2;
  const itemY = 0.17;
  const hullFront = JALUR_Z + HULL.depth / 2;
  const itemZ = hullFront + 0.06;
  const pageWidth = Math.max(0.75, arrow * textScale + 0.3);
  const pageX = half + 1.05 + pageWidth / 2;
  const bowX = -half - 0.5;
  const jalurLow = Math.min(-size * (hullFront + 0.3), screenY * itemY - size * itemZ - (SIZE.item * textScale) / 2);

  const cellSize = Math.max(0.74, cell * textScale + 0.16, (SIZE.cell * textScale + 0.1) / size);
  const headWidth = Math.max(0.55, head * textScale + 0.16);
  const cornerDepth = (SIZE.head * textScale + 0.14) / size;
  const headDepth = Math.max(0.5, (SIZE.head * textScale + 0.1) / size);
  const tableWidth = Math.max(headWidth + columns * cellSize, dimensions.corner * textScale + 0.2);
  const tableZ0 = Math.max(hullFront + 0.9, (0.12 - jalurLow) / size);
  const tableZ1 = tableZ0 + cornerDepth + headDepth + rows * cellSize;

  const keyWidth = Math.max(0.62, key * textScale + 0.2, (wideKey * textScale + 0.24) / 2);
  const keyDepth = Math.max(0.56, (SIZE.key * textScale + 0.1) / size);
  const deskWidth = Math.max(2.6, dimensions.desk * textScale + 0.5, KEY_COLUMNS * keyWidth + 0.3);
  const lineHeight = [textHeight(SIZE.sub), textHeight(SIZE.big), textHeight(SIZE.title)];
  const centerLine = (eachHeight: number, index: number) =>
    0.42 + sum(lineHeight.slice(0, index)) + (index * 0.1) / screenY + eachHeight / 2;
  const lineY = map(lineHeight, centerLine);
  const boardHeight = 0.42 + sum(lineHeight) + 0.2 / screenY + 0.16;
  const above = (otherScreenY: number) => (screenY * boardHeight - otherScreenY + 0.2) / size;
  const deskZ = isTall ? Math.max(hullFront + 0.9, above(jalurLow)) : Math.max(tableZ0 + 0.3, above(jalurLow));
  const bottomWidth = isTall ? 0 : tableWidth + 0.8 + deskWidth;
  const tableX0 = -bottomWidth / 2;
  const deskX = isTall ? 0 : tableX0 + tableWidth + 0.8 + deskWidth / 2;
  const desk = makeVector(deskX, 0, deskZ);
  // The first key row stands far enough in front that its labels clear the board's lowest line on screen.
  const keyZ0 = deskZ + Math.max(0.3 + keyDepth / 2, ((SIZE.key * textScale) / 2 + 0.08 - 0.2 * screenY) / size + 0.05);
  const keyX = (column: number, span = 1) => deskX + (column + span / 2 - KEY_COLUMNS / 2) * keyWidth;
  const keyZ = (row: number) => keyZ0 + row * keyDepth;
  const keysZ1 = keyZ(KEY_ROWS - 1) + keyDepth / 2;

  const cellX = (column: number) => tableX0 + headWidth + (column + 0.5) * cellSize;
  const cellZ = (row: number) => tableZ0 + cornerDepth + headDepth + (row + 0.5) * cellSize;
  const headX = tableX0 + headWidth / 2;
  const headZ = tableZ0 + cornerDepth + headDepth / 2;
  const corner = makeVector(tableX0 + (dimensions.corner * textScale) / 2 + 0.1, 0.1, tableZ0 + cornerDepth / 2);

  /** Screen rectangle of everything the camera must keep in view. */
  const box = (): ScreenBox => {
    const point = (point: THREE.Vector3, halfHeight = 0) => {
      const otherScreenY = screenY * point.y - size * point.z;
      return [
        { screenX: point.x, screenY: otherScreenY - halfHeight },
        { screenX: point.x, screenY: otherScreenY + halfHeight },
      ];
    };
    const ends = isTall ? [-half - 0.1, half + 0.1] : [-pageX - pageWidth / 2, pageX + pageWidth / 2];
    const listHullPoints = (x: number) => [
      ...point(makeVector(x, 0, hullFront + 0.3)),
      ...point(makeVector(x, numberY, JALUR_Z), (SIZE.number * textScale) / 2),
    ];
    const listTablePoints = (x: number) => [...point(makeVector(x, 0, tableZ0)), ...point(makeVector(x, 0, tableZ1))];
    const listDeskPoints = (side: number) => [
      ...point(makeVector(deskX + (side * deskWidth) / 2, boardHeight, deskZ)),
      ...point(makeVector(deskX + (side * KEY_COLUMNS * keyWidth) / 2, 0, keysZ1)),
    ];
    const points = [
      ...flatMap(ends, listHullPoints),
      ...(isTall ? [] : flatMap([tableX0, tableX0 + tableWidth], listTablePoints)),
      ...flatMap([-1, 1], listDeskPoints),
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
    x0: Math.min(otherBox.screenX0, -pageX - pageWidth) - 1.4,
    x1: Math.max(otherBox.screenX1, pageX + pageWidth) + 1.4,
    bank: hullFront + 0.35,
    z0: JALUR_Z - 2.4,
    z1: Math.max(keysZ1, isTall ? 0 : tableZ1) + 1.2,
    umar: isTall ? { x: -deskWidth / 2 - 0.5, z: deskZ + 0.2 } : { x: tableX0 - 0.45, z: tableZ0 + 0.5 },
  };
  return {
    textScale,
    isTall,
    visibleSeats,
    isBank: !isTall,
    deltaX,
    slotX,
    numberY,
    itemY,
    itemZ,
    pageWidth,
    pageX,
    bowX,
    cellSize,
    headW: headWidth,
    cellX,
    cellZ,
    headX,
    headZ,
    corner,
    tableX0,
    tableWidth,
    tableZ0,
    tableZ1,
    desk,
    deskWidth,
    boardHeight,
    lineY,
    keyWidth,
    keyDepth,
    keyX,
    keyZ,
    box: otherBox,
    scenery,
  };
}

export type Plan = ReturnType<typeof makePlan>;
