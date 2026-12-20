import { match } from "ts-pattern";
import { constant } from "lodash-es";
/**
 * Shared measures of the batik workshop. The site group is turned 45° so
 * local x runs straight across the screen, local y up it (foreshortened to
 * √⅔) and +z toward the viewer (a unit of depth moves a point √⅓ down the
 * screen). The gawangan stand in the plane z = 0, their cloths facing the
 * viewer like a chart: columns left to right, rows bottom to top.
 */

export const SITE_TURN = Math.PI / 4;
/** Screen height of one unit of local y, and screen drop of one unit of local z. */
export const UP = Math.sqrt(2 / 3);
export const DEPTH = Math.sqrt(1 / 3);

/** A cell of the cloth: one column wide, one row high (local units). */
export const CELL_WIDTH = 1;
export const CELL_HEIGHT = 1.12;

/** World sizes of in-world text before the plan's text scale; a glyph is ⅔ of its sprite. */
export const TEXT = { label: 0.34, chip: 0.32, caption: 0.28, sign: 0.32, title: 0.31, line: 0.28, button: 0.3 };
export const TEXT_MIN = 0.28;
export type TextSizes = typeof TEXT;
/** Phones keep every text near the smallest size: room is scarce there, and the smallest size already reads well. */
const TEXT_PHONE: TextSizes = {
  label: 0.3,
  chip: 0.29,
  caption: 0.28,
  sign: 0.29,
  title: 0.29,
  line: 0.28,
  button: 0.29,
};
export const textFor = (shape: Shape): TextSizes => (shape === "phone" ? TEXT_PHONE : TEXT);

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

/** Shares of the canvas taken by the HUD chips (top) and the overlay buttons (bottom), from their pixel sizes. */
export const bandsOf = (width: number, height: number) => {
  const whenWideBand = () => Math.max(96, 0.16 * height);
  const top = match(width)
    .when(constant(width / height >= TALL_ASPECT), whenWideBand)
    .when(constant(width < 500), constant(110))
    .otherwise(constant(86));
  return { top: top / height, bottom: 54 / height };
};

/** The canvas each shape is planned on and the letter size (CSS px) its smallest text must reach there. */
export const REFERENCE: Record<Shape, { width: number; height: number; pixels: number }> = {
  phone: { width: 343, height: 514, pixels: 12.2 },
  tablet: { width: 709, height: 887, pixels: 14.5 },
  wide: { width: 1221, height: 686, pixels: 14.2 },
};

/** Letter height (CSS px) of text of world size `size` at `ppu` CSS px per screen unit. */
export const letterPixels = (size: number, ppu: number) => (2 / 3) * size * ppu;

export interface ScreenBox {
  readonly screenX0: number;
  readonly screenX1: number;
  readonly screenY0: number;
  readonly screenY1: number;
}

/** Screen point of a site-local point (the site stands at the world origin). */
export const screenOf = (x: number, y: number, z: number) => ({ sx: x, sy: UP * y - DEPTH * z });

/** Font of every in-world label (as the engine draws it). */
const FONT = "700 64px 'Plus Jakarta Sans', system-ui, sans-serif";
const pen: { context: CanvasRenderingContext2D | null | undefined } = { context: undefined };

/** Width (world units) of a label of height `size`, as the engine's text sprite will be. */
export function textWidth(text: string, size: number) {
  if (pen.context === undefined)
    pen.context = typeof document === "undefined" ? null : document.createElement("canvas").getContext("2d");
  if (pen.context) pen.context.font = FONT;
  const width = pen.context ? pen.context.measureText(text).width : 64 * text.length * 0.6;
  return (size * Math.ceil(width + 64 * 0.9)) / Math.ceil(64 * 1.5);
}
