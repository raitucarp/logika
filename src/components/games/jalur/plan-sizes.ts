/**
 * Where everything stands on the river bank. The site group is turned 45°,
 * so local x runs straight across the screen and a point at height y and
 * depth z shows at sy = SY·y − SZ·z. The jalur floats at the back (a window
 * of W numbered seats; on wide canvases page rafts at both ends and the bow
 * with Ujang before seat 1), the bank of waiting clans lies in front with
 * Sari's call board and its keypad beside it. Tall canvases have no room for
 * the bank: the board and keypad stand right below the jalur, rowers are
 * answered by typing "suku,urutan", and the keypad turns the pages.
 */
export const screenY = Math.sqrt(2 / 3);

export const size = 1 / Math.sqrt(3);

/** World height of each kind of in-world text at text scale 1. */
export const SIZE = {
  number: 0.3,
  item: 0.27,
  cell: 0.27,
  head: 0.26,
  title: 0.3,
  big: 0.42,
  sub: 0.27,
  key: 0.3,
  arrow: 0.36,
};

export const MIN_SIZE = 0.26;

export const JALUR_Z = -1;

export const HULL = { height: 0.34, depth: 0.8 };

export const KEY_COLUMNS = 7;

export const KEY_ROWS = 3;

/** Widths of the level's texts at text scale 1, and the bank's shape. */
export interface Dimensions {
  readonly item: number;
  readonly number: number;
  readonly cell: number;
  readonly head: number;
  readonly corner: number;
  readonly desk: number;
  readonly arrow: number;
  readonly key: number;
  readonly wideKey: number;
  readonly rows: number;
  readonly columns: number;
}

export interface PlanChoice {
  readonly textScale: number;
  readonly isTall: boolean;
  /** Seats in the visible window. */
  readonly visibleSeats: number;
}
