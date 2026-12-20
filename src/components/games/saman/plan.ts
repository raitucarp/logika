import * as THREE from "three";
import { flatMap, map, max, min } from "lodash-es";
import type { ScreenBox } from "./frame";
import {
  BUTTON_DEPTH,
  DANCER_Z,
  Dimensions,
  FIGURE,
  MATERIAL_Z,
  PlanChoice,
  RUG,
  screenY,
  size,
  SIZE,
} from "./plan-sizes";

const vector = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const tier = (index: number, isStagger: boolean) => (isStagger ? index % 2 : 0);

export function makePlan(dimensions: Dimensions, planChoice: PlanChoice) {
  const { name, endless, button } = dimensions;
  const { textScale, isBelow } = planChoice;
  const label = Math.max(name, dimensions.rug) * textScale + 0.25;
  // Labels alternate in two tiers only when they would not fit side by side.
  const isStagger = planChoice.isStagger && label > 1.05;
  const deltaX = isStagger ? Math.max(1.05, label / 2 + 0.1) : Math.max(planChoice.isStagger ? 1.05 : 1.35, label);
  const scaledHeight = (textSize: number) => textSize * textScale;
  const slot = (index: number, slotCount: number) => (index - (slotCount - 1) / 2) * deltaX;
  const dancer = (index: number, dancerCount: number) => vector(slot(index, dancerCount), 0, DANCER_Z);
  const material = (index: number, rugCount: number) => vector(slot(index, rugCount), 0, MATERIAL_Z);
  const nameY = (index: number) =>
    FIGURE + 0.12 + scaledHeight(SIZE.name) / 2 + (tier(index, isStagger) * (scaledHeight(SIZE.name) + 0.06)) / screenY;
  /** Mat label depth below its mat (lower on screen), by tier. */
  const labelDeltaZ = (index: number) =>
    RUG.depth / 2 +
    (0.08 + scaledHeight(SIZE.material) / 2 + tier(index, isStagger) * (scaledHeight(SIZE.material) + 0.06)) / size;
  const chipY = 0.32 + scaledHeight(SIZE.chip) / 2;
  const dotsDeltaX = 0.85 * deltaX;
  const longestRow = Math.max(dimensions.dancers, dimensions.rugs);
  const half = ((longestRow - 1) / 2) * deltaX + RUG.width / 2 + (endless ? dotsDeltaX : 0);

  const buttonWidth = Math.max(1.3, button * textScale + 0.35);
  const textWidth = dimensions.board * textScale;
  const boardWidth = Math.max(2.6, textWidth + 0.6, 2 * buttonWidth + 0.3);
  const measureLineDepth = (index: number) =>
    0.62 + (2 - index) * (scaledHeight(SIZE.line) + 0.12) + (index === 0 ? 0.06 : 0);
  const lineY = map([0, 1, 2], measureLineDepth);
  const top = lineY[0] + scaledHeight(SIZE.title) / 2;
  const labelsLow = -size * (MATERIAL_Z + labelDeltaZ(isStagger ? 1 : 0)) - scaledHeight(SIZE.material) / 2;
  // Below: the board's top line sits under the lowest mat label on screen.
  const boardZ = isBelow
    ? Math.max(MATERIAL_Z + labelDeltaZ(1) + 0.9, (screenY * top - labelsLow + 0.25) / size)
    : -0.2;
  const board = vector(isBelow ? 0 : half + 0.75 + boardWidth / 2, 0, boardZ);
  const buttonZ = board.z + 0.45 + BUTTON_DEPTH / 2 + 0.55;
  const tolak = vector(board.x - buttonWidth / 2 - 0.15, 0, buttonZ);
  const tepuk = vector(board.x + buttonWidth / 2 + 0.15, 0, buttonZ);
  const signY = 0.5 + scaledHeight(SIZE.button) / 2;

  /** Screen rectangles of everything the camera must keep in view (the widest rows of the level). */
  const box = (): ScreenBox => {
    const point = (point: THREE.Vector3, halfWidth = 0, halfHeight = 0) => {
      const x = point.x;
      const otherScreenY = screenY * point.y - size * point.z;
      return [
        { screenX: x - halfWidth, screenY: otherScreenY - halfHeight },
        { screenX: x + halfWidth, screenY: otherScreenY + halfHeight },
      ];
    };
    const ends = [-1, 1];
    const boundDancerEnd = (end: number) => point(vector(end * half, FIGURE, DANCER_Z), 0.4, 0.3);
    const boundNameEnd = (end: number) =>
      point(
        vector(end * (half - RUG.width / 2), nameY(1), DANCER_Z),
        scaledHeight(name) / 2,
        scaledHeight(SIZE.name) / 2
      );
    const boundRugLabelEnd = (end: number) =>
      point(
        vector(end * (half - RUG.width / 2), 0, MATERIAL_Z + labelDeltaZ(1)),
        scaledHeight(dimensions.rug) / 2,
        scaledHeight(SIZE.material) / 2
      );
    const boundBoardEnd = (end: number) => point(vector(board.x + (end * boardWidth) / 2, 0, board.z + 0.45));
    const boundButton = ({ x, z }: THREE.Vector3) => [
      ...point(vector(x, 0, z + BUTTON_DEPTH / 2), buttonWidth / 2),
      ...point(vector(x, signY, z), buttonWidth / 2, scaledHeight(SIZE.button) / 2),
    ];
    const points = [
      ...flatMap(ends, boundDancerEnd),
      ...flatMap(ends, boundNameEnd),
      ...flatMap(ends, boundRugLabelEnd),
      ...flatMap(ends, boundBoardEnd),
      ...point(vector(board.x, lineY[0], board.z), textWidth / 2, scaledHeight(SIZE.title) / 2),
      ...flatMap([tolak, tepuk], boundButton),
    ];
    return {
      screenX0: min(map(points, "screenX")) ?? -5,
      screenX1: max(map(points, "screenX")) ?? 5,
      screenY0: min(map(points, "screenY")) ?? -3,
      screenY1: max(map(points, "screenY")) ?? 3,
    };
  };

  const scenery = {
    x0: -half - 1.4,
    x1: (isBelow ? half : board.x + boardWidth / 2) + 1.4,
    z0: DANCER_Z - 1.6,
    z1: Math.max(buttonZ, MATERIAL_Z + labelDeltaZ(1)) + 1.1,
  };
  return {
    ...planChoice,
    isStagger,
    dx: deltaX,
    dancer,
    material,
    nameY,
    labelDeltaZ,
    chipY,
    dotsDeltaX,
    board,
    boardWidth,
    lineY,
    tolak,
    tepuk,
    buttonWidth,
    signY,
    scenery,
    box: box(),
  };
}

export type Plan = ReturnType<typeof makePlan>;
export { RUG, DANCER_Z, MATERIAL_Z };
