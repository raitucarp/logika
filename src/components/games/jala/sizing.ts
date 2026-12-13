import { clamp, findIndex, map, maxBy, range, reduce } from "lodash-es";
import { TALL } from "./frame";

/**
 * How large in-world text is drawn for a canvas size. Phones keep the fixed
 * portrait fits from `fit.ts`; every other canvas aims for a glyph height in
 * CSS px that grows with the screen (13 px on a 600 px high laptop canvas,
 * up to 16 px), and the text floor that reaches it is searched for, since
 * the frame (and so the scale) changes with the size of the text.
 */

/** Glyphs are 2/3 of a text sprite's height. */
const SPRITE_PER_GLYPH = 1.5;

/** Sprite height (CSS px) of a 12 px glyph: no in-world text may be smaller. */
export const MIN_SPRITE_PX = 12 * SPRITE_PER_GLYPH;

/** Phone canvases: narrow and portrait. */
export const isPhone = (w: number, h: number) => w < 500 && w / h < TALL;

/** Glyph height (CSS px) the smallest in-world text should show on a canvas. */
const glyphFor = (w: number, h: number) => (w / h < TALL ? clamp(w / 48, 12, 16) : clamp(h / 45.6, 12.5, 16));

/**
 * Smallest text floor (world units) whose glyphs reach the target, given
 * `shown(floor)`: the sprite height in CSS px the floor ends up at once the
 * scene is laid out and framed with it. Scans upward, then bisects the first
 * step that reaches the target; where none does, takes the best one.
 */
export function floorFor(w: number, h: number, shown: (floor: number) => number) {
  const want = glyphFor(w, h) * SPRITE_PER_GLYPH;
  const sizes = map(range(36), (k) => 0.15 * 1.07 ** k);
  const k = findIndex(sizes, (f) => shown(f) >= want);
  if (k < 0) return maxBy(sizes, shown) ?? sizes[0];
  if (k === 0) return sizes[0];
  const halve = ([lo, hi]: number[]) => (shown((lo + hi) / 2) >= want ? [lo, (lo + hi) / 2] : [(lo + hi) / 2, hi]);
  return reduce(range(5), halve, [sizes[k - 1], sizes[k]])[1];
}
