import { flatMap, floor, map, max, range } from "lodash-es";
import type { Grid } from "./layout";
import type { Pack } from "./measure";
import { fixtureSignY, HEIGHT_FACTOR, DEPTH_FACTOR } from "./punden";

/**
 * The shapes a composition is made of (all on screen, in the site's frame):
 * slip boards (the lontar, the basket) with a title over rows of slips, and
 * fixtures (gong, elder) with their sign on top.
 */

export interface Box {
  readonly screenX0: number;
  readonly screenX1: number;
  readonly screenY0: number;
  readonly screenY1: number;
}

/** A slip board: left edge, width, rows, its depth, and the screen y of its bottom, first slip row and title. */
export interface Board {
  readonly left: number;
  readonly width: number;
  readonly rows: number;
  readonly z: number;
  readonly bottom: number;
  readonly gridTop: number;
  readonly titleY: number;
}

export interface Fixture {
  readonly x: number;
  readonly z: number;
}

/** Hill area and yard paving (x0, x1, z0, z1) in the site frame. */
export interface Ground {
  readonly hill: [number, number, number, number];
  readonly yard: [number, number, number, number];
}

export interface Plan {
  readonly size: number;
  readonly pitch: number;
  readonly grid: Grid;
  readonly signX: number;
  readonly lontar: Board;
  readonly basket: Board | null;
  readonly gong: Fixture;
  readonly elder: Fixture;
  readonly signY: number;
  readonly box: Box;
  readonly ground: Ground;
  /** Wide canvases have room for trees beside the hill. */
  readonly hasTrees: boolean;
}

const CELL_PAD = 0.12;
export const pitchOf = (textSize: number) => textSize + 0.08;
export const boardHeight = (textSize: number, rows: number) => 0.26 + textSize + rows * pitchOf(textSize);

/** Slips of one round in a board `width` wide: as many columns of its widest slip as fit. */
export const columnsOf = (slipCount: number, cell: number, width: number) =>
  Math.max(1, Math.min(slipCount, floor((width + 1e-6) / cell)));

/** Rows a board `width` wide needs in its fullest round. */
export const rowsOf = (packs: Pack[], textSize: number, width: number) => {
  const countPackRows = ({ slipCount, widest }: Pack) =>
    Math.ceil(slipCount / columnsOf(slipCount, widest * textSize + CELL_PAD, width));
  return max(map(packs, countPackRows)) ?? 0;
};

/** Board widths worth trying: whole columns of some round, never narrower than the title. */
export const widthsOf = (packs: Pack[], textSize: number, title: number) => {
  const createPackWidths = ({ slipCount, widest }: Pack) => {
    const measureColumnsWidth = (index: number) => index * (widest * textSize + CELL_PAD);
    return map(range(1, slipCount + 1), measureColumnsWidth);
  };
  const createWidth = (width: number) => Math.max(width, title * textSize);
  return map(flatMap(packs, createPackWidths), createWidth);
};

/** A board whose top edge shows at screen y `top`; its plank's foot stands 0.25 above the ground unless `z` is given. */
export function boardAt(textSize: number, left: number, width: number, rows: number, top: number, z?: number): Board {
  const titleY = top - 0.1 - textSize / 2;
  const gridTop = titleY - textSize / 2 - 0.06;
  const bottom = gridTop - rows * pitchOf(textSize) - 0.1;
  return { left, width, rows, z: z ?? (0.25 * HEIGHT_FACTOR - bottom) / DEPTH_FACTOR, bottom, gridTop, titleY };
}

/** A gong or elder whose sign is centred at screen (x, y). */
export const fixtureAt = (textSize: number, x: number, y: number): Fixture => ({
  x,
  z: (HEIGHT_FACTOR * fixtureSignY(textSize) - y) / DEPTH_FACTOR,
});
