import { flatMap, map, reduce, sum } from "lodash-es";

export interface StepSpots {
  x: number;
  row: number;
}

/**
 * Where everything stands on the beach (site frame). The site group is
 * turned 45°, so local x runs straight across the screen and a point at
 * height y and depth z shows at sy = SY·y − SZ·z. The main column, from the
 * top: the boat's sign over its sail, the cargo crates on the deck with their
 * labels, the law board, the witness slots and (on wide canvases) Indah's
 * slate. The plaques stand in a second column beside it (wide) or below it
 * (tall). Rows are spaced on screen by the text height, so labels never
 * overlap at any text scale.
 */
export const screenY = Math.sqrt(2 / 3);

export const size = 1 / Math.sqrt(3);

/** World height of in-world text at text scale 1 (signs are a little larger). */
export const SIZE = { text: 0.28, sign: 0.3 };

export const MIN_SIZE = 0.28;

export const DECK_Y = 0.34;

export const CRATE_TOP = DECK_Y + 0.26;

export const GAP = 0.12;

/** A plank: its sign height above the sand and the depth of its block. */
export const PLAQUE = { signY: 0.26, depth: 0.34 };

/** Depth at which a point at height y shows at screen height sy. */
export const zAt = (y: number, otherScreenY: number) => (screenY * y - otherScreenY) / size;

/** Widths of the level's texts at text scale 1. */
export interface Dimensions {
  readonly cargo: number;
  readonly cells: number;
  readonly boat: number;
  readonly law: number;
  readonly slot: number;
  readonly line: number;
  /** Plaque widths of every check (one list per check). */
  readonly plaques: number[][];
}

/** Plaques laid in rows no wider than `room`: centre x of each and its row. */
export function wrap(widths: number[], room: number, gap: number) {
  const accumulatePlaqueRows = (accumulator: number[][], width: number, index: number) => {
    const last = accumulator[accumulator.length - 1];
    const measureSpacedWidth = (earlierIndex: number) => widths[earlierIndex] + gap;
    const used = last ? sum(map(last, measureSpacedWidth)) : Infinity;
    return last && used + width <= room ? [...accumulator.slice(0, -1), [...last, index]] : [...accumulator, [index]];
  };
  const rows = reduce(widths, accumulatePlaqueRows, []);
  const createRowSpots = (row: number[], otherIndex: number) => {
    const readPlaqueWidth = (index: number) => widths[index];
    const total = sum(map(row, readPlaqueWidth)) + gap * (row.length - 1);
    const createSpotInRow = (index: number, position: number) => {
      const measureSpacedWidth = (earlierIndex: number) => widths[earlierIndex] + gap;
      return {
        x: -total / 2 + sum(map(row.slice(0, position), measureSpacedWidth)) + widths[index] / 2,
        row: otherIndex,
      };
    };
    return map(row, createSpotInRow);
  };
  return flatMap(rows, createRowSpots);
}

export interface Choice {
  readonly textScale: number;
  readonly isTall: boolean;
}
