/**
 * Where everything stands in the yard (site frame). The site group is
 * turned 45°, so local x runs straight across the screen and a point at
 * height y and depth z shows at sy = SY·y − SZ·z. The floor zone: two sign
 * rows behind the square floor, the floor, the waiting panels (to the right
 * on wide canvases, in front on tall ones), then the plaques. The ruler
 * zone: two rows of mark labels over the bamboo ruler, the gold label in
 * front of it, then the plaques. Rows are spaced by the text height, so
 * labels never overlap at any text scale.
 */
export const screenY = Math.sqrt(2 / 3);

export const size = 1 / Math.sqrt(3);

/** World height of each kind of in-world text at text scale 1. */
export const SIZE = { sign: 0.3, mark: 0.28, plaque: 0.3 };

export const MIN_SIZE = 0.28;

/** Side of the floor (whatever its tiles), height of the ruler beam and the top of its pegs. */
export const FLOOR = 4;

export const BEAM_Y = 0.42;

export const PEG_TOP = 0.95;

/** Widths of the level's texts at text scale 1. */
export interface Dimensions {
  /** Widest floor sign. */
  readonly sign: number;
  /** Largest waiting panel side (world units). */
  readonly panel: number;
  /** Plaque widths of every plaque set a zone may show. */
  readonly plaques: { readonly floor: number[][]; readonly ruler: number[][] };
  /** Ruler length the marks need at text scale k (labels apart, click targets wide enough). */
  readonly ruler: (textScale: number) => number;
  readonly gold: number;
}

/** Depth at which a point at height y shows at screen height sy. */
export const zAt = (y: number, otherScreenY: number) => (screenY * y - otherScreenY) / size;

/** Height at which a point at depth z shows at screen height sy. */
export const yAt = (z: number, otherScreenY: number) => (otherScreenY + size * z) / screenY;
