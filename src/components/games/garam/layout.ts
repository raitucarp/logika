/**
 * Where things stand, in the site's own frame: the site group is turned 45°
 * so local x runs straight across the screen, y up, and +z toward the
 * viewer. Pan ⟨n, m⟩ sits in row n (rows run toward the viewer, down the
 * screen) and column m (to the right), like the array in Cantor's book; the
 * corner ⟨0, 0⟩ is at the back left, where the wide dikes meet.
 */

export const SITE_TURN = Math.PI / 4;
/** Distance between pan centres, and the brine square of a pan. */
export const PITCH = 1;
export const PAN = 0.84;
/** Depth of the strip of faded pans just past the window's open edges. */
export const GHOST = 0.5;
/** Width of the dike walk along the top and left of the field. */
export const DIKE = 0.42;

/**
 * World sizes of in-world text before the plan's text scale. A glyph is
 * about 2/3 of a sprite's height; the planner picks the scale from the
 * pixels a world unit gets on a reference canvas of each shape. Numbers on
 * the pans may not grow past `NUM_MAX` (one row is 0.577 high on screen).
 */
export const TEXT = { num: 0.3, axis: 0.28, title: 0.32, line: 0.3, button: 0.3 };
export const TEXT_MIN = 0.28;
export const NUM_MAX = 0.5;

/** Board rows, in board units (the board is scaled by the text scale). */
export const PANEL = { pad: 0.22, row: 0.37, btn: 0.46 };

/** Canvases narrower than this (width / height) are tall. */
export const TALL_ASPECT = 1.1;

export type Shape = "phone" | "tablet" | "wide";

export const shapeOf = (w: number, h: number, tallUntil = TALL_ASPECT): Shape =>
  w / h >= tallUntil ? "wide" : w < 500 ? "phone" : "tablet";

/** Shares of the canvas taken by the HUD chips (top) and the overlay buttons (bottom). */
export const bandsOf = (w: number, h: number) => {
  const top = w / h >= TALL_ASPECT ? Math.max(96, 0.16 * h) : w < 500 ? 110 : 86;
  return { top: top / h, bottom: 54 / h };
};

/** The canvas each shape is planned on and the letter size (CSS px) wanted there. */
export const REFERENCE: Record<Shape, { w: number; h: number; px: number }> = {
  phone: { w: 341, h: 512, px: 12.5 },
  tablet: { w: 709, h: 887, px: 14 },
  wide: { w: 1221, h: 686, px: 14.5 },
};

export interface ScreenBox {
  sx0: number;
  sx1: number;
  sy0: number;
  sy1: number;
}

/** Screen offset of a site point (x across, y up the screen). */
export const screenOf = (x: number, y: number, z: number) => ({ sx: x, sy: 0.8165 * y - 0.5774 * z });

/** Site z that shows a point of height y at screen height sy. */
export const zFor = (y: number, sy: number) => (0.8165 * y - sy) / 0.5774;

/** The field's frame: the site position of pan ⟨n, m⟩ (centred on the window). */
export interface FieldFrame {
  rows: number;
  cols: number;
  x: (m: number) => number;
  z: (n: number) => number;
}

export const fieldFrame = (rows: number, cols: number): FieldFrame => ({
  rows,
  cols,
  x: (m) => (m - (cols - 1) / 2) * PITCH,
  z: (n) => (n - (rows - 1) / 2) * PITCH,
});

/** Site edges of the window: left and top inner edges, right and bottom outer edges. */
export const edgesOf = (f: FieldFrame) => ({
  left: f.x(0) - PITCH / 2,
  top: f.z(0) - PITCH / 2,
  right: f.x(f.cols - 1) + PITCH / 2,
  bottom: f.z(f.rows - 1) + PITCH / 2,
});
