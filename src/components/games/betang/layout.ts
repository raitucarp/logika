import { reduce } from "lodash-es";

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

/** Doors shown in the framed row, and roll-call turns shown at most, per shape. */
export const DOORS: Record<Shape, number> = { phone: 7, tablet: 9, wide: 11 };
export const RIBBON: Record<Shape, number> = { phone: 7, tablet: 10, wide: 12 };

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

/** Site height (on a board standing at depth z) shown at screen height sy. */
export const yFor = (z: number, sy: number) => (sy + 0.5774 * z) / 0.8165;

/** Splits items of the given widths into rows no wider than `maxW` (indices per row; an item wider than a row gets its own). */
export const flowRows = (widths: number[], maxW: number, gap: number): number[][] =>
  reduce(
    widths,
    (rows: { items: number[]; w: number }[], w, i) => {
      const last = rows[rows.length - 1];
      if (last && last.w + gap + w <= maxW) return [...rows.slice(0, -1), { items: [...last.items, i], w: last.w + gap + w }];
      return [...rows, { items: [i], w }];
    },
    []
  ).map((r) => r.items);

/** Centres of items of the given widths laid in one row centred on 0. */
export const rowCentres = (widths: number[], gap: number) => {
  const total = widths.reduce((s, w) => s + w, 0) + gap * Math.max(0, widths.length - 1);
  return widths.map((w, i) => -total / 2 + widths.slice(0, i).reduce((s, v) => s + v + gap, 0) + w / 2);
};
