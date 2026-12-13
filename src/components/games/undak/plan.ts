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
  sx0: number;
  sx1: number;
  sy0: number;
  sy1: number;
}

/** A slip board: left edge, width, rows, its depth, and the screen y of its bottom, first slip row and title. */
export interface Board {
  left: number;
  width: number;
  rows: number;
  z: number;
  bottom: number;
  gridTop: number;
  titleY: number;
}

export interface Fixture {
  x: number;
  z: number;
}

/** Hill area and yard paving (x0, x1, z0, z1) in the site frame. */
export interface Ground {
  hill: [number, number, number, number];
  yard: [number, number, number, number];
}

export interface Plan {
  size: number;
  pitch: number;
  grid: Grid;
  signX: number;
  lontar: Board;
  basket: Board | null;
  gong: Fixture;
  elder: Fixture;
  signY: number;
  box: Box;
  ground: Ground;
  /** Wide canvases have room for trees beside the hill. */
  trees: boolean;
}

const CELL_PAD = 0.12;
export const pitchOf = (s: number) => s + 0.08;
export const boardHeight = (s: number, rows: number) => 0.26 + s + rows * pitchOf(s);

/** Slips of one round in a board `width` wide: as many columns of its widest slip as fit. */
export const columnsOf = (n: number, cell: number, width: number) => Math.max(1, Math.min(n, floor((width + 1e-6) / cell)));

/** Rows a board `width` wide needs in its fullest round. */
export const rowsOf = (packs: Pack[], s: number, width: number) =>
  max(map(packs, (p) => Math.ceil(p.n / columnsOf(p.n, p.w * s + CELL_PAD, width)))) ?? 0;

/** Board widths worth trying: whole columns of some round, never narrower than the title. */
export const widthsOf = (packs: Pack[], s: number, title: number) =>
  map(flatMap(packs, (p) => map(range(1, p.n + 1), (c) => c * (p.w * s + CELL_PAD))), (w) => Math.max(w, title * s));

/** A board whose top edge shows at screen y `top`; its plank's foot stands 0.25 above the ground unless `z` is given. */
export function boardAt(s: number, left: number, width: number, rows: number, top: number, z?: number): Board {
  const titleY = top - 0.1 - s / 2;
  const gridTop = titleY - s / 2 - 0.06;
  const bottom = gridTop - rows * pitchOf(s) - 0.1;
  return { left, width, rows, z: z ?? (0.25 * K - bottom) / Q, bottom, gridTop, titleY };
}

/** A gong or elder whose sign is centred at screen (x, y). */
export const fixtureAt = (s: number, x: number, y: number): Fixture => ({ x, z: (K * fixtureSignY(s) - y) / Q });
