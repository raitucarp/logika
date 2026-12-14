/**
 * Where things stand, in the site's own frame: the site group is turned 45°
 * so local x runs straight across the screen, y up, and +z toward the
 * viewer. The channels run along z between granite boulders: boats come up
 * from the front (z = approach) to the answer line (z = 0) below the
 * lighthouse island at the back. The watch desk stands beside the channels
 * (wide canvases) or in front of them (tall canvases).
 */

export const SITE_TURN = Math.PI / 4;

/** Height of a boat's tag (centre) above the water. */
export const TAG_Y = 1.05;
/** How far in front of the answer line boats appear: wide and tall canvases. */
export const APPROACH = { wide: 2.1, tall: 1.5 };

/**
 * World sizes of in-world text before the plan's text scale. A glyph is
 * about 2/3 of a sprite's height; the planner picks the scale from the
 * pixels a world unit gets on a reference canvas of each shape.
 */
export const TEXT = { item: 0.3, title: 0.32, line: 0.3, button: 0.3 };
export const TEXT_MIN = 0.3;

/** Desk rows, in desk units (the desk is scaled by the text scale). */
export const PANEL = { pad: 0.26, row: 0.4, btn: 0.5, cell: 0.3, gap: 0.14 };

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

/** Centre of item i in a row of n spaced dx apart. */
export const rowX = (i: number, n: number, dx: number) => (i - (n - 1) / 2) * dx;
