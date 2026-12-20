import type * as THREE from "three";
import { chunk, flatMap, map, max, min, sum, take } from "lodash-es";
import type { Box } from "./frame";

/**
 * Placement of the fishermen's board and the shore tools, in screen
 * units: either a block under the net (one or two columns of clue lines) or
 * a column to its left. Every candidate is returned with the box it makes
 * together with the net, so the caller keeps the one the camera shows largest.
 */

export interface Spot {
  readonly sprite: THREE.Sprite;
  readonly screenX: number;
  readonly screenY: number;
}

export interface Plan {
  readonly spots: Spot[];
  readonly box: Box;
}

interface Row {
  readonly sprites: THREE.Sprite[];
  readonly offsetsX: number[];
}

const GAP = 0.14;

/** Width a sprite is laid out with: room for its widest wording when it has one (`userData.room`, at base size). */
const widthOf = ({ userData, scale }: THREE.Sprite) => {
  const room: number | undefined = userData.room;
  const base: THREE.Vector3 | undefined = userData.base;
  return room && base ? Math.max(scale.x, (room * scale.y) / base.y) : scale.x;
};

/** Sprites side by side, centred on the row. */
const packed = (sprites: THREE.Sprite[]): Row => {
  const widths = map(sprites, widthOf);
  const total = sum(widths) + GAP * (sprites.length - 1);
  const centerSpriteOffset = (width: number, index: number) =>
    -total / 2 + sum(take(widths, index)) + GAP * index + width / 2;
  return { sprites, offsetsX: map(widths, centerSpriteOffset) };
};

/** Clue lines in two aligned columns (an odd last line stays in the left one). */
const paired = (lines: THREE.Sprite[]): Row[] => {
  const off = ((max(map(lines, widthOf)) ?? 0) + GAP) / 2;
  const createPairedRow = (pair: THREE.Sprite[]) => ({
    sprites: pair,
    offsetsX: pair.length === 2 ? [-off, off] : [-off],
  });
  return map(chunk(lines, 2), createPairedRow);
};

const createLeft = ({ sprites, offsetsX }: Row) => {
  const readSpriteLeft = (sprite: THREE.Sprite, index: number) => offsetsX[index] - widthOf(sprite) / 2;
  return map(sprites, readSpriteLeft);
};
const createRight = ({ sprites, offsetsX }: Row) => {
  const readSpriteRight = (sprite: THREE.Sprite, index: number) => offsetsX[index] + widthOf(sprite) / 2;
  return map(sprites, readSpriteRight);
};

const extent = (rows: Row[]) => {
  const lefts = flatMap(rows, createLeft);
  const rights = flatMap(rows, createRight);
  return (max(rights) ?? 0) - (min(lefts) ?? 0);
};

const readSpriteY = ({ scale }: THREE.Sprite) => scale.y;
const createHeight = ({ sprites }: Row) => max(map(sprites, readSpriteY)) ?? 0;

/** Rows stacked downward from `top`, centred on `cx`. */
const stack = (rows: Row[], centerX: number, top: number): Spot[] => {
  const heights = map(rows, createHeight);
  const placeSpriteRow = ({ sprites, offsetsX }: Row, index: number) => {
    const screenY = top - sum(take(heights, index)) - GAP * index - heights[index] / 2;
    const placeSprite = (sprite: THREE.Sprite, spriteIndex: number) => ({
      sprite,
      screenX: centerX + offsetsX[spriteIndex],
      screenY,
    });
    return map(sprites, placeSprite);
  };
  return flatMap(rows, placeSpriteRow);
};

const readSpotLeft = ({ screenX, sprite }: Spot) => screenX - widthOf(sprite) / 2;
const readSpotRight = ({ screenX, sprite }: Spot) => screenX + widthOf(sprite) / 2;
const readSpotBottom = ({ screenY, sprite }: Spot) => screenY - sprite.scale.y / 2;
const readSpotTop = ({ screenY, sprite }: Spot) => screenY + sprite.scale.y / 2;

const boxOf = (spots: Spot[], { screenX0, screenX1, screenY0, screenY1 }: Box): Box => ({
  screenX0: min([screenX0, ...map(spots, readSpotLeft)]) ?? screenX0,
  screenX1: max([screenX1, ...map(spots, readSpotRight)]) ?? screenX1,
  screenY0: min([screenY0, ...map(spots, readSpotBottom)]) ?? screenY0,
  screenY1: max([screenY1, ...map(spots, readSpotTop)]) ?? screenY1,
});

export interface BoardParts {
  readonly title: THREE.Sprite;
  readonly lines: THREE.Sprite[];
  readonly tools: THREE.Sprite[][];
}

const createSingleRow = (line: THREE.Sprite) => packed([line]);

/** Every portrait arrangement of the board around the net's screen box. */
export function boardPlans(net: Box, parts: BoardParts): Plan[] {
  const { title, lines } = parts;
  const { screenX0, screenX1, screenY0, screenY1 } = net;
  const tools = map(parts.tools, packed);
  const single = [packed([title]), ...map(lines, createSingleRow), ...tools];
  const double = [packed([title]), ...paired(lines), ...tools];
  const under = (rows: Row[]) => stack(rows, (screenX0 + screenX1) / 2, screenY0 - 2 * GAP);
  const beside = stack(single, screenX0 - 2 * GAP - extent(single) / 2, screenY1);
  const createBoardPlan = (spots: Spot[]) => ({ spots, box: boxOf(spots, net) });
  return map([under(single), under(double), beside], createBoardPlan);
}
