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
  readonly sx: number;
  readonly sy: number;
}

export interface Plan {
  readonly spots: Spot[];
  readonly box: Box;
}

interface Row {
  readonly sprites: THREE.Sprite[];
  readonly dx: number[];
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
  return { sprites, dx: map(widths, (width, index) => -total / 2 + sum(take(widths, index)) + GAP * index + width / 2) };
};

/** Clue lines in two aligned columns (an odd last line stays in the left one). */
const paired = (lines: THREE.Sprite[]): Row[] => {
  const off = ((max(map(lines, widthOf)) ?? 0) + GAP) / 2;
  return map(chunk(lines, 2), (pair) => ({ sprites: pair, dx: pair.length === 2 ? [-off, off] : [-off] }));
};

const extent = (rows: Row[]) => {
  const lefts = flatMap(rows, ({ sprites, dx }) => map(sprites, (sprite, index) => dx[index] - widthOf(sprite) / 2));
  const rights = flatMap(rows, ({ sprites, dx }) => map(sprites, (sprite, index) => dx[index] + widthOf(sprite) / 2));
  return (max(rights) ?? 0) - (min(lefts) ?? 0);
};

/** Rows stacked downward from `top`, centred on `cx`. */
const stack = (rows: Row[], cx: number, top: number): Spot[] => {
  const heights = map(rows, ({ sprites }) => max(map(sprites, ({ scale }) => scale.y)) ?? 0);
  return flatMap(rows, ({ sprites, dx }, index) => {
    const sy = top - sum(take(heights, index)) - GAP * index - heights[index] / 2;
    return map(sprites, (sprite, spriteIndex) => ({ sprite, sx: cx + dx[spriteIndex], sy }));
  });
};

const boxOf = (spots: Spot[], { sx0, sx1, sy0, sy1 }: Box): Box => ({
  sx0: min([sx0, ...map(spots, ({ sx, sprite }) => sx - widthOf(sprite) / 2)]) ?? sx0,
  sx1: max([sx1, ...map(spots, ({ sx, sprite }) => sx + widthOf(sprite) / 2)]) ?? sx1,
  sy0: min([sy0, ...map(spots, ({ sy, sprite }) => sy - sprite.scale.y / 2)]) ?? sy0,
  sy1: max([sy1, ...map(spots, ({ sy, sprite }) => sy + sprite.scale.y / 2)]) ?? sy1,
});

export interface BoardParts {
  readonly title: THREE.Sprite;
  readonly lines: THREE.Sprite[];
  readonly tools: THREE.Sprite[][];
}

/** Every portrait arrangement of the board around the net's screen box. */
export function boardPlans(net: Box, parts: BoardParts): Plan[] {
  const { title, lines } = parts;
  const { sx0, sx1, sy0, sy1 } = net;
  const tools = map(parts.tools, packed);
  const single = [packed([title]), ...map(lines, (line) => packed([line])), ...tools];
  const double = [packed([title]), ...paired(lines), ...tools];
  const under = (rows: Row[]) => stack(rows, (sx0 + sx1) / 2, sy0 - 2 * GAP);
  const beside = stack(single, sx0 - 2 * GAP - extent(single) / 2, sy1);
  return map([under(single), under(double), beside], (spots) => ({ spots, box: boxOf(spots, net) }));
}
