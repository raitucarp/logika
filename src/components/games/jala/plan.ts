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
  sprite: THREE.Sprite;
  sx: number;
  sy: number;
}

export interface Plan {
  spots: Spot[];
  box: Box;
}

interface Row {
  sprites: THREE.Sprite[];
  dx: number[];
}

const GAP = 0.14;

/** Width a sprite is laid out with: room for its widest wording when it has one (`userData.room`, at base size). */
const widthOf = (s: THREE.Sprite) => {
  const room = s.userData.room as number | undefined;
  const base = s.userData.base as THREE.Vector3 | undefined;
  return room && base ? Math.max(s.scale.x, (room * s.scale.y) / base.y) : s.scale.x;
};

/** Sprites side by side, centred on the row. */
const packed = (sprites: THREE.Sprite[]): Row => {
  const widths = map(sprites, widthOf);
  const total = sum(widths) + GAP * (sprites.length - 1);
  return { sprites, dx: map(widths, (w, i) => -total / 2 + sum(take(widths, i)) + GAP * i + w / 2) };
};

/** Clue lines in two aligned columns (an odd last line stays in the left one). */
const paired = (lines: THREE.Sprite[]): Row[] => {
  const off = ((max(map(lines, widthOf)) ?? 0) + GAP) / 2;
  return map(chunk(lines, 2), (pair) => ({ sprites: pair, dx: pair.length === 2 ? [-off, off] : [-off] }));
};

const extent = (rows: Row[]) => {
  const lefts = flatMap(rows, (r) => map(r.sprites, (s, k) => r.dx[k] - widthOf(s) / 2));
  const rights = flatMap(rows, (r) => map(r.sprites, (s, k) => r.dx[k] + widthOf(s) / 2));
  return (max(rights) ?? 0) - (min(lefts) ?? 0);
};

/** Rows stacked downward from `top`, centred on `cx`. */
const stack = (rows: Row[], cx: number, top: number): Spot[] => {
  const heights = map(rows, (r) => max(map(r.sprites, (s) => s.scale.y)) ?? 0);
  return flatMap(rows, (r, i) => {
    const sy = top - sum(take(heights, i)) - GAP * i - heights[i] / 2;
    return map(r.sprites, (sprite, k) => ({ sprite, sx: cx + r.dx[k], sy }));
  });
};

const boxOf = (spots: Spot[], net: Box): Box => ({
  sx0: min([net.sx0, ...map(spots, (p) => p.sx - widthOf(p.sprite) / 2)]) ?? net.sx0,
  sx1: max([net.sx1, ...map(spots, (p) => p.sx + widthOf(p.sprite) / 2)]) ?? net.sx1,
  sy0: min([net.sy0, ...map(spots, (p) => p.sy - p.sprite.scale.y / 2)]) ?? net.sy0,
  sy1: max([net.sy1, ...map(spots, (p) => p.sy + p.sprite.scale.y / 2)]) ?? net.sy1,
});

export interface BoardParts {
  title: THREE.Sprite;
  lines: THREE.Sprite[];
  tools: THREE.Sprite[][];
}

/** Every portrait arrangement of the board around the net's screen box. */
export function boardPlans(net: Box, parts: BoardParts): Plan[] {
  const tools = map(parts.tools, packed);
  const single = [packed([parts.title]), ...map(parts.lines, (l) => packed([l])), ...tools];
  const double = [packed([parts.title]), ...paired(parts.lines), ...tools];
  const under = (rows: Row[]) => stack(rows, (net.sx0 + net.sx1) / 2, net.sy0 - 2 * GAP);
  const beside = stack(single, net.sx0 - 2 * GAP - extent(single) / 2, net.sy1);
  return map([under(single), under(double), beside], (spots) => ({ spots, box: boxOf(spots, net) }));
}
