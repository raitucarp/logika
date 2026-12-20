import { match } from "ts-pattern";
import { constant } from "lodash-es";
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
export const PANEL = { pad: 0.26, row: 0.4, button: 0.5, cell: 0.3, gap: 0.14 };

/** Canvases narrower than this (width / height) are tall. */
export const TALL_ASPECT = 1.1;

export type Shape = "phone" | "tablet" | "wide";

const whenWide = () => "wide" as const;
const whenPhone = () => "phone" as const;
const otherwiseTablet = () => "tablet" as const;

export const shapeOf = (width: number, height: number, tallUntil = TALL_ASPECT): Shape =>
  match(width)
    .when(constant(width / height >= tallUntil), whenWide)
    .when(constant(width < 500), whenPhone)
    .otherwise(otherwiseTablet);

/** Shares of the canvas taken by the HUD chips (top) and the overlay buttons (bottom). */
export const bandsOf = (width: number, height: number) => {
  const whenWideCanvas = () => Math.max(96, 0.16 * height);
  const top = match(width)
    .when(constant(width / height >= TALL_ASPECT), whenWideCanvas)
    .when(constant(width < 500), constant(110))
    .otherwise(constant(86));
  return { top: top / height, bottom: 54 / height };
};

/** The canvas each shape is planned on and the letter size (CSS px) wanted there. */
export const REFERENCE: Record<Shape, { width: number; height: number; letterPixels: number }> = {
  phone: { width: 341, height: 512, letterPixels: 12.5 },
  tablet: { width: 709, height: 887, letterPixels: 14 },
  wide: { width: 1221, height: 686, letterPixels: 14.5 },
};

export interface ScreenBox {
  readonly screenX0: number;
  readonly screenX1: number;
  readonly screenY0: number;
  readonly screenY1: number;
}

/** Screen offset of a site point (x across, y up the screen). */
export const screenOf = (x: number, y: number, z: number) => ({ sx: x, screenY: 0.8165 * y - 0.5774 * z });

/** Site z that shows a point of height y at screen height sy. */
export const zFor = (y: number, screenY: number) => (0.8165 * y - screenY) / 0.5774;

/** Centre of item i in a row of n spaced dx apart. */
export const rowX = (index: number, itemCount: number, deltaX: number) => (index - (itemCount - 1) / 2) * deltaX;
