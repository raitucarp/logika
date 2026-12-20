import { max, min } from "lodash-es";
import type { ScreenBox } from "./frame";
import type { Pair, Specification } from "./types";

/**
 * Where everything stands in the garden (site frame). The site group is
 * turned 45°, so local x runs straight across the screen and a point at
 * height y and depth z shows at sy = SY·y − SZ·z. A bush ⟨a, b⟩ stands at
 * x = a·GX, z = −b·GZ: leaves to the right, water up the slope, the ravine
 * (water 0) across the middle and the factory at the origin. The rows are
 * spaced wider than the columns so the slope reads almost square on screen.
 * Daun numbers run under the front row, air numbers up the left side; the
 * order board stands to the right on wide canvases and below on tall ones.
 */

export const screenY = Math.sqrt(2 / 3);
export const size = 1 / Math.sqrt(3);
export const gridX = 1;
export const GRID_Z = 1.5;
/** World height of each kind of in-world text at text scale 1. */
export const SIZE = { axis: 0.3, sign: 0.3, hover: 0.32, title: 0.3, order: 0.38, next: 0.28, bound: 0.28 };
export const MIN_SIZE = 0.28;
/** Height of the number labels and signs above the ground. */
const LABEL_Y = 0.25;

export const positionOf = (pair: Pair) => ({ x: pair[0] * gridX, z: -pair[1] * GRID_Z });

/** Widths of the level's texts at text scale 1. */
export interface Dimensions {
  readonly axisNumber: number;
  readonly leaves: number;
  readonly water: number;
  readonly ravine: number;
  readonly title: number;
  readonly order: number;
  readonly next: number;
}

export interface Spot {
  readonly x: number;
  readonly z: number;
  readonly y: number;
}

export interface Plan {
  readonly textScale: number;
  readonly isTall: boolean;
  readonly box: ScreenBox;
  /** Every how many columns a daun number is written (2 when the numbers would touch). */
  readonly every: number;
  readonly front: Spot;
  readonly left: Spot;
  readonly leaves: Spot;
  readonly water: Spot;
  /** The ravine sign (wide canvases only). */
  readonly ravine: Spot | null;
  /** The board: title, order and next line, top to bottom. */
  readonly board: { readonly title: Spot; readonly order: Spot; readonly next: Spot; readonly width: number };
}

/** Heights (sprite centres) that stack texts of screen heights `hs`, bottom first, with gap `g`. */
const stack = (y0: number, textHeights: number[], gap: number) => {
  const accumulateCenters = (centersY: number[], height: number, index: number) => [
    ...centersY,
    index === 0 ? y0 : centersY[index - 1] + (textHeights[index - 1] / 2 + gap + height / 2) / screenY,
  ];
  return textHeights.reduce(accumulateCenters, []);
};

export function makePlan(
  specification: Specification,
  dimensions: Dimensions,
  textScale: number,
  isTall: boolean
): Plan {
  const { axisNumber, title, next } = dimensions;
  const [minimumLeaves, maximumLeaves] = specification.window.leaves;
  const [minimumWater, maximumWater] = specification.window.water;
  const axisTextSize = SIZE.axis * textScale;
  const front: Spot = { x: 0, z: minimumWater === 0 ? 0.55 : -minimumWater * GRID_Z + 0.95, y: LABEL_Y };
  const left: Spot = { x: minimumLeaves * gridX - 0.55 - (axisNumber * textScale) / 2, z: 0, y: LABEL_Y };
  const leaves: Spot = {
    x: ((minimumLeaves + maximumLeaves) / 2) * gridX,
    z: front.z + (axisTextSize / 2 + 0.12 + (SIZE.sign * textScale) / 2) / size,
    y: LABEL_Y,
  };
  const water: Spot = {
    x: left.x + ((dimensions.water - axisNumber) * textScale) / 2,
    z: -(maximumWater + 0.75) * GRID_Z,
    y: LABEL_Y,
  };
  const rightEdgeX = maximumLeaves * gridX + 0.5;
  const ravine = isTall ? null : { x: rightEdgeX + 0.25 + (dimensions.ravine * textScale) / 2, z: 0, y: LABEL_Y };
  const screenYOf = ({ y, z }: Spot) => screenY * y - size * z;
  const textHeights = [SIZE.next * textScale, SIZE.order * textScale, SIZE.title * textScale];
  const [nextY, orderY, titleY] = stack(0.35, textHeights, 0.1 * textScale);
  const boardWidth = (max([title, dimensions.order, next]) ?? 1) * textScale;
  const latticeTop = screenY * 0.9 + size * maximumWater * GRID_Z + 0.2;
  const bottomOfFront = screenYOf(leaves) - (SIZE.sign * textScale) / 2;
  const boardMid = (screenY * (nextY + titleY)) / 2 + (textHeights[2] / 2 - textHeights[0] / 2) / 2;
  const zWide = (boardMid - (latticeTop + bottomOfFront) / 2) / size;
  const zTall = (screenY * titleY + textHeights[2] / 2 - bottomOfFront + 0.3) / size;
  const boxX = isTall
    ? ((minimumLeaves + maximumLeaves) / 2) * gridX
    : Math.max(rightEdgeX, ravine ? ravine.x + (dimensions.ravine * textScale) / 2 : rightEdgeX) + 0.5 + boardWidth / 2;
  const boardZ = isTall ? zTall : zWide;
  const board = {
    title: { x: boxX, z: boardZ, y: titleY },
    order: { x: boxX, z: boardZ, y: orderY },
    next: { x: boxX, z: boardZ, y: nextY },
    width: boardWidth,
  };
  /** The lowest of the bottom line and the front of the board's plinth. */
  const boardBottom = Math.min(
    screenY * nextY - size * boardZ - textHeights[0] / 2,
    -size * (boardZ + 0.5) - screenY * 0.25
  );
  const boardTop = screenY * titleY - size * boardZ + textHeights[2] / 2;
  const box: ScreenBox = {
    screenX0:
      min([
        left.x - (axisNumber * textScale) / 2,
        water.x - (dimensions.water * textScale) / 2,
        isTall ? boxX - boardWidth / 2 : Infinity,
      ]) ?? 0,
    screenX1:
      max([
        rightEdgeX,
        ravine ? ravine.x + (dimensions.ravine * textScale) / 2 : rightEdgeX,
        isTall ? boxX + boardWidth / 2 : boxX + boardWidth / 2,
      ]) ?? 0,
    screenY0: min([bottomOfFront, boardBottom]) ?? 0,
    screenY1: max([latticeTop + SIZE.hover * textScale, screenYOf(water) + (SIZE.sign * textScale) / 2, boardTop]) ?? 0,
  };
  return {
    textScale,
    isTall,
    box,
    every: axisNumber * textScale > 0.86 * gridX ? 2 : 1,
    front,
    left,
    leaves,
    water,
    ravine,
    board,
  };
}
