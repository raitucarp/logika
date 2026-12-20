import { constant, reduce } from "lodash-es";
import { match } from "ts-pattern";

interface ReadItemsInput {
  items: number[];
}

/**
 * Where things stand, in the site's own frame: the site group is turned 45°
 * so local x runs straight across the screen, y up, and +z toward the
 * viewer. The betang's front wall stands at z = 0 with its gallery
 * (serambi) on stilts in front of it; the board stands on the yard further
 * in front, its top just below the gallery on screen.
 */

export const SITE_TURN = Math.PI / 4;

/** Gallery floor height, door height, gallery depth (in front of the wall). */
export const HOUSE = { floor: 0.7, door: 1.0, depth: 0.9 };

/** World size of in-world text before the plan's text scale; a glyph is about 2/3 of a sprite's height. */
export const TEXT = 0.3;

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
export const REFERENCE: Record<Shape, { width: number; height: number; pixels: number }> = {
  phone: { width: 341, height: 512, pixels: 12.5 },
  tablet: { width: 709, height: 887, pixels: 14 },
  wide: { width: 1221, height: 686, pixels: 14.5 },
};

/** Doors shown in the framed row, and roll-call turns shown at most, per shape. */
export const DOORS: Record<Shape, number> = { phone: 7, tablet: 9, wide: 11 };
export const RIBBON: Record<Shape, number> = { phone: 7, tablet: 10, wide: 12 };

export interface ScreenBox {
  readonly screenX0: number;
  readonly screenX1: number;
  readonly screenY0: number;
  readonly screenY1: number;
}

/** Screen offset of a site point (x across, y up the screen). */
export const screenOf = (x: number, y: number, z: number) => ({ sx: x, sy: 0.8165 * y - 0.5774 * z });

/** Site z that shows a point of height y at screen height sy. */
export const zFor = (y: number, screenY: number) => (0.8165 * y - screenY) / 0.5774;

/** Site height (on a board standing at depth z) shown at screen height sy. */
export const yFor = (z: number, screenY: number) => (screenY + 0.5774 * z) / 0.8165;

const readItems = ({ items }: ReadItemsInput) => items;

interface FlowIntoRowsRow {
  readonly items: number[];
  readonly width: number;
}

/** Splits items of the given widths into rows no wider than `maxW` (indices per row; an item wider than a row gets its own). */
export const flowRows = (widths: number[], maxWidth: number, gap: number): number[][] => {
  const flowIntoRows = (rows: FlowIntoRowsRow[], width: number, index: number) => {
    const last = rows[rows.length - 1];
    if (last && last.width + gap + width <= maxWidth)
      return [...rows.slice(0, -1), { items: [...last.items, index], width: last.width + gap + width }];
    return [...rows, { items: [index], width }];
  };
  return reduce(widths, flowIntoRows, []).map(readItems);
};

const accumulateTotalWidth = (width: number, itemWidth: number) => width + itemWidth;

/** Centres of items of the given widths laid in one row centred on 0. */
export const rowCentres = (widths: number[], gap: number) => {
  const total = widths.reduce(accumulateTotalWidth, 0) + gap * Math.max(0, widths.length - 1);
  const toItemCenter = (width: number, index: number) => {
    const accumulateWidthWithGap = (width: number, itemWidth: number) => width + itemWidth + gap;
    return -total / 2 + widths.slice(0, index).reduce(accumulateWidthWithGap, 0) + width / 2;
  };
  return widths.map(toItemCenter);
};
