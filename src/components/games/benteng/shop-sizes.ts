import { ROWS } from "./board";
import { LIFT } from "./frame";

/**
 * Where towers are chosen (keys 1–6): on wide screens a harbour pier in front
 * of the island; on portrait phones a grid of floating cards under it, up to
 * three per row, each tag without the key number.
 */
export const STEP = 1.75;

export const PIER_Z = ROWS + 0.9;

export const DECK_Y = -0.12;

/** Portrait cards: columns, height above the sea, gaps and deck size (screen units). */
export const CARD_COLUMNS = 3;

export const CARD_Y = 0.9;

export const GAP = 0.22;

export const DECK_HEIGHT = 0.12;

export const DECK_SCREEN = 0.62;

/** World heights of the pier tags and the portrait card tags (before the look's text multiplier). */
export const PIER_TAG = 0.38;

export const TOUCH_TAG = 0.4;

/** Screen height of one unit of local depth on a deck turned 45° (it then reads as an upright rectangle). */
export const DEPTH_SHOWN = LIFT / Math.SQRT2;

/** A unit deck block is this wide once its bevel is added. */
export const BEVEL_GROWTH = 1.1;
