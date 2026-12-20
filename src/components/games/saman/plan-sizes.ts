/**
 * Where everything stands in the site frame. The site group is turned 45°,
 * so local x runs straight across the screen and a point at height y and
 * depth z shows at sy = SY·y − SZ·z. The dancers kneel in one row at the
 * back, the mats lie in a row in front; the board stands right of the rows
 * (or below them), its Tolak and Tepuk buttons in front of it. On tall
 * canvases (and crowded rows) names and mat labels alternate in two tiers.
 */
export const screenY = Math.sqrt(2 / 3);

export const size = 1 / Math.sqrt(3);

/** World height of each kind of in-world text at text scale 1. */
export const SIZE = { name: 0.3, material: 0.3, chip: 0.28, title: 0.42, line: 0.32, button: 0.34, dots: 0.42 };

export const MIN_SIZE = 0.28;

export const DANCER_Z = -1.5;

export const MATERIAL_Z = 1.3;

export const FIGURE = 1.0;

export const RUG = { width: 0.92, depth: 0.78 };

export const BUTTON_DEPTH = 0.72;

/** Widths of the level's texts at text scale 1, and the largest rows. */
export interface Dimensions {
  readonly name: number;
  readonly rug: number;
  readonly board: number;
  readonly button: number;
  readonly dancers: number;
  readonly rugs: number;
  readonly endless: boolean;
}

export interface PlanChoice {
  readonly textScale: number;
  readonly isStagger: boolean;
  readonly isBelow: boolean;
}
