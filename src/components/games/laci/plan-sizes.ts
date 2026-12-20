/**
 * Where everything stands in the shop frame. The site group is turned 45°,
 * so local x runs straight across the screen and a point at height y and
 * depth z shows at sy = SY·y − SZ·z. The long rack of drawers stands at the
 * back (a window of W drawers with page buttons at both ends), the tray of
 * pairs lies on the counter in front, and the order board with its Aman
 * chest stands beside the tray (wide canvases) or below it (tall ones).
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
  button: 0.32,
  arrow: 0.36,
};

export const MIN_SIZE = 0.26;

export const RACK_Z = -1;

export const DRAWER = { height: 0.92, depth: 0.7 };

export const BUTTON_DEPTH = 0.62;

/** Widths of the level's texts at text scale 1, and the tray's shape. */
export interface Dimensions {
  readonly item: number;
  readonly number: number;
  readonly cell: number;
  readonly head: number;
  readonly corner: number;
  readonly desk: number;
  readonly arrow: number;
  readonly button: number;
  /** Cells per tray row (empty: no tray). */
  readonly rows: number[];
  /** Column headers above the tray (pairs and fractions). */
  readonly hasColumnHeads: boolean;
}

export interface PlanChoice {
  readonly textScale: number;
  readonly isTall: boolean;
  /** Drawers in the visible window (ten on wide canvases, four or five on tall ones). */
  readonly visibleDrawers: number;
}
