import { match } from "ts-pattern";
import { constant } from "lodash-es";
/**
 * Where things stand, in the site's own frame: the site group is turned 45°
 * so local x runs straight across the screen, y up, and +z toward the
 * viewer. The bins stand on the loft at the back (z = −ROW_Z, high), the
 * bakul row on the mill floor at the front (z = +ROW_Z); the talang run
 * down between them, like the arrows of a function diagram.
 */

export const SITE_TURN = Math.PI / 4;
/** Height of a bin (hopper). */
export const BIN_HEIGHT = 0.5;

/** The mill's frame: the top of the loft floor the bins stand on, and the rows at z = ∓rowZ. Tall canvases get a squatter mill. */
export interface Mill {
  readonly loft: number;
  readonly rowZ: number;
}

export const MILL_WIDE: Mill = { loft: 1.0, rowZ: 1.3 };
export const MILL_TALL: Mill = { loft: 0.75, rowZ: 0.95 };

/** Height of a sack resting in its bin. */
export const sackY = ({ loft }: Mill) => loft + BIN_HEIGHT - 0.08;

/**
 * World sizes of in-world text before the plan's text scale. A glyph is
 * about 2/3 of a sprite's height; the planner picks the scale from the
 * pixels a world unit gets on a reference canvas of each shape.
 */
export const TEXT = { item: 0.3, title: 0.32, line: 0.3, button: 0.3 };
export const TEXT_MIN = 0.3;

/** Panel (order board) rows, in panel units (the panel is scaled by the text scale). */
export const PANEL = { pad: 0.28, row: 0.41, button: 0.5 };

/** Canvases narrower than this (width / height) are tall. */
export const TALL_ASPECT = 1.1;

export type Shape = "phone" | "tablet" | "wide";

const whenWideCanvas = () => "wide" as const;
const whenPhoneCanvas = () => "phone" as const;
const otherwiseTabletCanvas = () => "tablet" as const;

export const shapeOf = (width: number, height: number, tallUntil = TALL_ASPECT): Shape =>
  match(width)
    .when(constant(width / height >= tallUntil), whenWideCanvas)
    .when(constant(width < 500), whenPhoneCanvas)
    .otherwise(otherwiseTabletCanvas);

/** Shares of the canvas taken by the HUD chips (top) and the overlay buttons (bottom). */
export const bandsOf = (width: number, height: number) => {
  const whenWideTopBand = () => Math.max(96, 0.16 * height);
  const top = match(width)
    .when(constant(width / height >= TALL_ASPECT), whenWideTopBand)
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

/** Letter tiers of crowded rows: odd items sit one step further out. */
export const tierOf = (index: number, isStagger: boolean) => (isStagger && index % 2 === 1 ? 1 : 0);
