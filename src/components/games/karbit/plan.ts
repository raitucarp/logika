import { clamp, flatMap, map, max, min, sum } from "lodash-es";
import type { ScreenBox } from "./frame";
import {
  CANNON_Z,
  Dimensions,
  IMAN_Z,
  PlanChoice,
  PLANK,
  PlankSpot,
  screenY,
  screenYOf,
  size,
  SIZE,
} from "./plan-sizes";
import { createPlankLayout } from "./plank-layout";
import { createGridRows } from "./grid-rows";

export function makePlan(dimensions: Dimensions, planChoice: PlanChoice) {
  const { rows, head, board } = dimensions;
  const { textScale, isBeside, isCompact } = planChoice;
  const textHeight = (textSize: number) => (textSize * textScale) / screenY;
  const deltaX = Math.max(
    1.05,
    dimensions.number * textScale + 0.2,
    dimensions.value * textScale + 0.2,
    SIZE.lamp * textScale * 1.3 + 0.1
  );
  const slotX = (index: number) => (index - (dimensions.cannonCount - 1) / 2) * deltaX;
  const rowX0 = slotX(0) - deltaX / 2;
  const rowX1 = slotX(dimensions.cannonCount) + deltaX / 2;
  // Cannons and Iman grow with the slot when the text is large (phones), so they stay readable.
  const cannonScale = clamp((deltaX - 0.1) / 0.95, 1, 1.8);
  const imanZ = CANNON_Z + (IMAN_Z - CANNON_Z) * cannonScale;
  const numberY = 1.0 * cannonScale + textHeight(SIZE.number) / 2;
  const valueY = numberY + textHeight(SIZE.number) / 2 + 0.1 / screenY + textHeight(SIZE.value) / 2;
  const labelTop =
    dimensions.value > 0
      ? screenYOf(valueY, CANNON_Z) + (SIZE.value * textScale) / 2
      : screenYOf(numberY, CANNON_Z) + (SIZE.number * textScale) / 2;
  const { rowHeight, lampRadius, rowY, columnHeadY, gridTop } = createGridRows({ textScale, isCompact, deltaX, rows });
  const bank = CANNON_Z - 0.75 * cannonScale;
  const gridZ = Math.min(bank - 1.8, -(labelTop + 0.25 - screenY * 0.1) / size);
  const headWidth = head * textScale + 0.3;
  const headX = rowX0 - headWidth / 2 - 0.05;
  const gridX0 = rowX0 - headWidth - 0.15;

  const lineHeight = isCompact
    ? [textHeight(SIZE.sub), textHeight(SIZE.big)]
    : [textHeight(SIZE.sub), textHeight(SIZE.big), textHeight(SIZE.title)];
  const centerLine = (eachHeight: number, index: number) =>
    0.3 + sum(lineHeight.slice(0, index)) + (index * 0.12) / screenY + eachHeight / 2;
  const lineY = map(lineHeight, centerLine);
  const boardHeight = 0.3 + sum(lineHeight) + ((lineHeight.length - 1) * 0.12) / screenY + 0.15;
  const boardWidth = Math.max(3, board * textScale + 0.6);
  const { boardX, boardZ, plateY, planks } = createPlankLayout({
    textScale,
    dimensions,
    isBeside,
    boardWidth,
    rowX1,
    rowX0,
    imanZ,
    boardHeight,
    cannonScale,
    textHeight,
    lineY,
  });

  const box = (): ScreenBox => {
    const rectangle = (x0: number, x1: number, screenY0: number, screenY1: number) => [
      { screenX: x0, screenY: screenY0 },
      { screenX: x1, screenY: screenY1 },
    ];
    const measurePlankBox = ({ x, width, z }: PlankSpot) =>
      rectangle(
        x - width / 2,
        x + width / 2,
        screenYOf(0, z + PLANK.depth / 2),
        screenYOf(plateY, z) + (SIZE.button * textScale) / 2
      );
    const points = [
      ...rectangle(gridX0, rowX1, screenYOf(0.1, gridZ), screenYOf(gridTop, gridZ)),
      ...rectangle(rowX0, rowX1, -size * (imanZ + 0.3 * cannonScale), labelTop),
      ...rectangle(
        boardX - boardWidth / 2,
        boardX + boardWidth / 2,
        screenYOf(0, boardZ + 0.1),
        screenYOf(boardHeight, boardZ)
      ),
      ...flatMap(flatMap(planks), measurePlankBox),
    ];
    return {
      screenX0: min(map(points, "screenX")) ?? -5,
      screenX1: max(map(points, "screenX")) ?? 5,
      screenY0: min(map(points, "screenY")) ?? -3,
      screenY1: max(map(points, "screenY")) ?? 3,
    };
  };

  const otherBox = box();
  const nearZ = max(map(flatMap(planks), "z")) ?? boardZ;
  const scenery = {
    x0: otherBox.screenX0 - 2.5,
    x1: otherBox.screenX1 + 2.5,
    bank,
    farBank: gridZ + 0.6,
    z0: gridZ - 1.6,
    z1: nearZ + 2,
  };
  return {
    textScale,
    isBeside,
    isCompact,
    cannonScale,
    imanZ,
    cannonCount: dimensions.cannonCount,
    rows,
    deltaX,
    slotX,
    rowX0,
    rowX1,
    numberY,
    valueY,
    rowH: rowHeight,
    lampRadius,
    rowY,
    columnHeadY,
    gridTop,
    gridZ,
    headX,
    gridX0,
    lineY,
    boardHeight,
    boardWidth,
    boardX,
    boardZ,
    plateY,
    planks,
    box: otherBox,
    scenery,
  };
}

export type Plan = ReturnType<typeof makePlan>;
