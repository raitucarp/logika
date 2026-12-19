import { flatMap, floor, map, max, range } from "lodash-es";
import type { Grid } from "./layout";
import type { Pack } from "./measure";
import { fixtureSignY, K, Q } from "./punden";

/**
 * The shapes a composition is made of (all on screen, in the site's frame):
 * slip boards (the lontar, the basket) with a title over rows of slips, and
 * fixtures (gong, elder) with their sign on top.
 */

export interface Box {
  readonly sx0: number;
  readonly sx1: number;
  readonly sy0: number;
  readonly sy1: number;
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
export const pitchOf = (s: number) => s + 0.08;
export const boardHeight = (s: number, rows: number) => 0.26 + s + rows * pitchOf(s);

/** Slips of one round in a board `width` wide: as many columns of its widest slip as fit. */
export const columnsOf = (n: number, cell: number, width: number) => Math.max(1, Math.min(n, floor((width + 1e-6) / cell)));

/** Rows a board `width` wide needs in its fullest round. */
export const rowsOf = (packs: Pack[], s: number, width: number) =>
  max(map(packs, ({ n, w }) => Math.ceil(n / columnsOf(n, w * s + CELL_PAD, width)))) ?? 0;

/** Board widths worth trying: whole columns of some round, never narrower than the title. */
export const widthsOf = (packs: Pack[], s: number, title: number) =>
  map(flatMap(packs, ({ n, w }) => map(range(1, n + 1), (c) => c * (w * s + CELL_PAD))), (width) => Math.max(width, title * s));

/** A board whose top edge shows at screen y `top`; its plank's foot stands 0.25 above the ground unless `z` is given. */
export function boardAt(s: number, left: number, width: number, rows: number, top: number, z?: number): Board {
  const titleY = top - 0.1 - s / 2;
  const gridTop = titleY - s / 2 - 0.06;
  const bottom = gridTop - rows * pitchOf(s) - 0.1;
  return { left, width, rows, z: z ?? (0.25 * K - bottom) / Q, bottom, gridTop, titleY };
}

/** A gong or elder whose sign is centred at screen (x, y). */
export const fixtureAt = (s: number, x: number, y: number): Fixture => ({ x, z: (K * fixtureSignY(s) - y) / Q });
