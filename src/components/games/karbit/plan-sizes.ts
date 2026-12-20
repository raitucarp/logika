import { map, reduce, sum } from "lodash-es";

/**
 * Where everything stands on the riverbank (site frame). The site group is
 * turned 45°, so local x runs straight across the screen and a point at
 * height y and depth z shows at sy = SY·y − SZ·z. Kak Ros' board stands on
 * the far bank (back), the river runs between, the cannon row lies on the
 * near bank with Iman walking behind the breeches, and the firing sheet
 * with its planks stands in front (tall canvases) or beside the row (wide).
 */
export const screenY = Math.sqrt(2 / 3);

export const size = 1 / Math.sqrt(3);

/** World height of each kind of in-world text at text scale 1. */
export const SIZE = {
  number: 0.28,
  value: 0.28,
  lamp: 0.26,
  head: 0.26,
  title: 0.26,
  big: 0.34,
  sub: 0.26,
  button: 0.28,
};

export const MIN_SIZE = 0.26;

export const CANNON_Z = -0.15;

/** Where Iman walks, behind the breeches, at cannon scale 1. */
export const IMAN_Z = 0.95;

export const PLANK = { height: 0.2, depth: 0.5 };

export const GAP = 0.3;

/** Widths of the level's texts at text scale 1, and the sizes of its pieces. */
export interface Dimensions {
  readonly cannonCount: number;
  readonly rows: number;
  readonly head: number;
  readonly number: number;
  /** Widest value above a cannon (0: no values in this level). */
  readonly value: number;
  readonly board: number;
  /** Widths of the plank texts, per round. */
  readonly planks: number[][];
}

export interface PlanChoice {
  readonly textScale: number;
  /** The sheet stands beside the row (wide canvases) instead of in front. */
  readonly isBeside: boolean;
  /** Tall canvases: no title line on the sheet, lamp rows closer together. */
  readonly isCompact: boolean;
}

export interface PlankSpot {
  readonly x: number;
  readonly z: number;
  readonly width: number;
}

export const screenYOf = (y: number, z: number) => screenY * y - size * z;

/** Greedy rows of plank indices that fit in `avail`. */
export const wrap = (widths: number[], avail: number) => {
  const packPlank = (rows: number[][], width: number, index: number) => {
    const last = rows[rows.length - 1];
    const measurePlankStep = (plankIndex: number) => widths[plankIndex] + GAP;
    const used = last ? sum(map(last, measurePlankStep)) : Infinity;
    return last && used + width <= avail ? [...rows.slice(0, -1), [...last, index]] : [...rows, [index]];
  };
  return reduce(widths, packPlank, []);
};
