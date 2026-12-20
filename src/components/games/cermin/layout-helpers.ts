import { clamp } from "lodash-es";
import { PORTRAIT_ASPECT } from "./frame";

/** Gaps, as shares of the text height. */
export const ROW_GAP = 0.2;

export const COLUMN_GAP = 0.35;

export const TABLE_GAP = 0.5;

export const INDENT = 0.8;

/** From this canvas width on, labels also keep clear of the cabinets and fruits themselves. */
export const ROOMY = 500;

/** A glyph is 2/3 of a text sprite's height. */
const GLYPH = 2 / 3;

/** Smallest glyph (CSS px) and the canvas widths it is meant for; larger canvases get up to `grow` times more. */
const PHONE = { glyph: 12.4, width: 341, grow: 1.3 };

const WIDE = { glyph: 12.4, width: 960, grow: 1.5 };

/**
 * A line stays beside its plate while, with the ✓ / ✗ mark a check puts in
 * front of it (≈ 15% wider), it would not shrink below an 11 px glyph.
 */
export const MARK_ROOM = (1.15 * 11) / (GLYPH * PHONE.glyph * 1.5);

/** Text sprite height (CSS px) for a canvas: 12.4 px glyphs on a phone or a 960 px wide canvas, more on larger ones. */
export const textPixels = (width: number, height: number) => {
  const canvasProfile = width / height < PORTRAIT_ASPECT ? PHONE : WIDE;
  return (canvasProfile.glyph * clamp(width / canvasProfile.width, 1, canvasProfile.grow)) / GLYPH;
};

export const countPlaqueRows = (shouldHang: boolean) => (shouldHang ? 2 : 1);

export const createSize = (index: number) => 0.1 * 1.06 ** index;
