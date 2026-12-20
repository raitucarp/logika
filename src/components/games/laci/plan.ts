import * as THREE from "three";
import { flatMap, map, max, min, sum } from "lodash-es";
import type { ScreenBox } from "./frame";
import { BUTTON_DEPTH, Dimensions, DRAWER, PlanChoice, RACK_Z, screenY, size, SIZE } from "./plan-sizes";

const makeVector = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export function makePlan(dimensions: Dimensions, planChoice: PlanChoice) {
  const { arrow, rows, cell, head, hasColumnHeads, button } = dimensions;
  const { textScale, isTall, visibleDrawers } = planChoice;
  const textHeight = (textSize: number) => (textSize * textScale) / screenY;
  const deltaX = Math.max(1, dimensions.item * textScale + 0.16, dimensions.number * textScale + 0.16);
  const half = (visibleDrawers * deltaX) / 2;
  const slotX = (index: number) => (index - (visibleDrawers - 1) / 2) * deltaX;
  const itemY = DRAWER.height * 0.52;
  const numberY = DRAWER.height + 0.08 + textHeight(SIZE.number) / 2;
  const pageWidth = Math.max(0.75, arrow * textScale + 0.3);
  const pageX = half + 0.15 + pageWidth / 2;
  const rackFront = RACK_Z + DRAWER.depth / 2;
  const itemZ = rackFront + 0.12;
  /** Lowest screen point of the rack: its front edge, or a large drawer label hanging below it. */
  const rackLow = Math.min(-size * rackFront, screenY * itemY - size * itemZ - (SIZE.item * textScale) / 2);

  const hasTray = rows.length > 0;
  const cellSize = Math.max(0.74, cell * textScale + 0.16, (SIZE.cell * textScale + 0.1) / size);
  const headWidth = Math.max(0.55, head * textScale + 0.16);
  const cornerDepth = (SIZE.head * textScale + 0.14) / size;
  const headDepth = hasColumnHeads ? Math.max(0.5, (SIZE.head * textScale + 0.1) / size) : 0;
  const columnCount = max(rows) ?? 0;
  const trayWidth = hasTray ? Math.max(headWidth + columnCount * cellSize, dimensions.corner * textScale + 0.2) : 0;
  const trayZ0 = Math.max(rackFront + 0.4, (0.12 - rackLow) / size);
  const trayZ1 = trayZ0 + cornerDepth + headDepth + rows.length * cellSize;

  const deskWidth = Math.max(2.6, dimensions.desk * textScale + 0.5);
  const lineHeight = [textHeight(SIZE.sub), textHeight(SIZE.big), textHeight(SIZE.title)];
  const placeBoardLine = (eachHeight: number, index: number) =>
    0.36 + sum(lineHeight.slice(0, index)) + (index * 0.1) / screenY + eachHeight / 2;
  const lineY = map(lineHeight, placeBoardLine);
  const boardHeight = 0.36 + sum(lineHeight) + 0.2 / screenY + 0.16;
  const buttonWidth = Math.max(1.4, button * textScale + 0.4);
  const above = (otherScreenY: number) => (screenY * boardHeight - otherScreenY + 0.2) / size;
  const deskZ = isTall
    ? Math.max((hasTray ? trayZ1 : rackFront) + 0.6, above(hasTray ? -size * trayZ1 : rackLow))
    : Math.max(trayZ0 + 0.3, above(rackLow));
  const bottomWidth = hasTray && !isTall ? trayWidth + 0.8 + deskWidth : 0;
  const trayX0 = isTall || !hasTray ? -trayWidth / 2 : -bottomWidth / 2;
  const deskX = isTall || !hasTray ? 0 : trayX0 + trayWidth + 0.8 + deskWidth / 2;
  const desk = makeVector(deskX, 0, deskZ);
  // The chest stands far enough in front that its sign clears the board's lowest line on screen.
  const amanDeltaZ = Math.max(0.45 + BUTTON_DEPTH / 2, (((SIZE.sub + SIZE.button) * textScale) / 2 + 0.14) / size);
  const aman = makeVector(deskX, 0, deskZ + amanDeltaZ);
  const amanY = 0.34 + textHeight(SIZE.button) / 2;

  const cellX = (column: number) => trayX0 + headWidth + (column + 0.5) * cellSize;
  const cellZ = (row: number) => trayZ0 + cornerDepth + headDepth + (row + 0.5) * cellSize;
  const headX = trayX0 + headWidth / 2;
  const headZ = trayZ0 + cornerDepth + headDepth / 2;
  const corner = makeVector(trayX0 + (dimensions.corner * textScale) / 2 + 0.1, 0.1, trayZ0 + cornerDepth / 2);

  /** Screen rectangle of everything the camera must keep in view. */
  const box = (): ScreenBox => {
    const point = (point: THREE.Vector3, halfWidth = 0, halfHeight = 0) => {
      const otherScreenY = screenY * point.y - size * point.z;
      return [
        { screenX: point.x - halfWidth, screenY: otherScreenY - halfHeight },
        { screenX: point.x + halfWidth, screenY: otherScreenY + halfHeight },
      ];
    };
    const ends = [-pageX - pageWidth / 2, pageX + pageWidth / 2];
    const frameRackEnd = (x: number) => [
      ...point(makeVector(x, 0, rackFront)),
      ...point(makeVector(x, numberY, RACK_Z), 0, (SIZE.number * textScale) / 2),
    ];
    const frameTrayEdge = (x: number) => [...point(makeVector(x, 0, trayZ0)), ...point(makeVector(x, 0, trayZ1))];
    const frameDeskSide = (side: number) => [
      ...point(makeVector(deskX + (side * deskWidth) / 2, boardHeight, deskZ)),
      ...point(makeVector(deskX + (side * buttonWidth) / 2, 0, aman.z + BUTTON_DEPTH / 2)),
    ];
    const points = [
      ...flatMap(ends, frameRackEnd),
      ...(hasTray ? flatMap([trayX0, trayX0 + trayWidth], frameTrayEdge) : []),
      ...flatMap([-1, 1], frameDeskSide),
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
    x0: Math.min(otherBox.screenX0, -pageX - pageWidth) - 1.2,
    x1: Math.max(otherBox.screenX1, pageX + pageWidth) + 1.2,
    z0: RACK_Z - DRAWER.depth / 2 - 0.5,
    z1: Math.max(aman.z + BUTTON_DEPTH, hasTray ? trayZ1 : 0) + 1.2,
  };
  return {
    textScale,
    isTall,
    visibleDrawers,
    deltaX,
    slotX,
    itemY,
    itemZ,
    numberY,
    pageWidth,
    pageX,
    cellSize,
    headW: headWidth,
    cellX,
    cellZ,
    headX,
    headZ,
    corner,
    trayX0,
    trayWidth,
    trayZ0,
    trayZ1,
    desk,
    deskWidth,
    boardHeight,
    lineY,
    aman,
    amanY,
    buttonWidth,
    box: otherBox,
    scenery,
  };
}

export type Plan = ReturnType<typeof makePlan>;
