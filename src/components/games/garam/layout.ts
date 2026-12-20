import { match } from "ts-pattern";
import { constant } from "lodash-es";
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
export const TEXT = { number: 0.3, axis: 0.28, title: 0.32, line: 0.3, button: 0.3 };
export const TEXT_MIN = 0.28;
export const NUMBER_MAX = 0.5;

/** Board rows, in board units (the board is scaled by the text scale). */
export const PANEL = { pad: 0.22, row: 0.37, button: 0.46 };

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
  const whenWideBand = () => Math.max(96, 0.16 * height);
  const top = match(width)
    .when(constant(width / height >= TALL_ASPECT), whenWideBand)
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

/** The field's frame: the site position of pan ⟨n, m⟩ (centred on the window). */
export interface FieldFrame {
  readonly rows: number;
  readonly columns: number;
  readonly x: (column: number) => number;
  readonly z: (row: number) => number;
}

export const fieldFrame = (rows: number, columns: number): FieldFrame => ({
  rows,
  columns,
  x: (column) => (column - (columns - 1) / 2) * PITCH,
  z: (row) => (row - (rows - 1) / 2) * PITCH,
});

/** Site edges of the window: left and top inner edges, right and bottom outer edges. */
export const edgesOf = ({ x, z, columns, rows }: FieldFrame) => ({
  left: x(0) - PITCH / 2,
  top: z(0) - PITCH / 2,
  right: x(columns - 1) + PITCH / 2,
  bottom: z(rows - 1) + PITCH / 2,
});
