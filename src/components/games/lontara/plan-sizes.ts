/**
 * Where everything stands in the site frame. The site group is turned 45°,
 * so local x runs straight across the screen and a point at height y and
 * depth z shows at sy = SY·y − SZ·z. The sign rack stands at the back, the
 * spelling leaves lie on the mat in front, each with its reverse entry in
 * front of it; Puang Sitti's desk stands right of the rows (or below them),
 * its Uji and Mustahil chests in front of it. On tall canvases (and crowded
 * rows) sign names and entries alternate in two tiers.
 */
export const screenY = Math.sqrt(2 / 3);

export const size = 1 / Math.sqrt(3);

/** World height of each kind of in-world text at text scale 1. */
export const SIZE = { name: 0.3, spell: 0.4, entry: 0.32, title: 0.42, line: 0.32, button: 0.36, dots: 0.42 };

export const MIN_SIZE = 0.3;

/** Height of a sign's glyph tile at text scale 1 (it grows with the text, up to half as big again). */
export const GLYPH = 0.74;

export const STAND = 0.36;

export const SIGN_Z = -1.6;

export const CARD_Z = 1.4;

export const CARD = { width: 0.9, depth: 0.62 };

export const BUTTON_DEPTH = 0.72;

/** Widths of the level's texts at text scale 1, and the largest rows. */
export interface Dimensions {
  readonly name: number;
  readonly spell: number;
  readonly entry: number;
  readonly board: number;
  readonly button: number;
  readonly signs: number;
  readonly spellings: number;
  readonly shift: number;
  readonly endless: "right" | "both" | "none";
}

export interface PlanChoice {
  readonly textScale: number;
  readonly isStagger: boolean;
  readonly isBelow: boolean;
}
