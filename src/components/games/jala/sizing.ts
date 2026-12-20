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
export const MIN_SPRITE_PIXELS = 12 * SPRITE_PER_GLYPH;

/** Phone canvases: narrow and portrait. */
export const isPhone = (width: number, height: number) => width < 500 && width / height < TALL;

/** Glyph height (CSS px) the smallest in-world text should show on a canvas. */
const glyphFor = (width: number, height: number) =>
  width / height < TALL ? clamp(width / 48, 12, 16) : clamp(height / 45.6, 12.5, 16);

const createSize = (index: number) => 0.15 * 1.07 ** index;

type ShownFunction = (floor: number) => number;

/**
 * Smallest text floor (world units) whose glyphs reach the target, given
 * `shown(floor)`: the sprite height in CSS px the floor ends up at once the
 * scene is laid out and framed with it. Scans upward, then bisects the first
 * step that reaches the target; where none does, takes the best one.
 */
export function floorFor(width: number, height: number, shown: ShownFunction) {
  const want = glyphFor(width, height) * SPRITE_PER_GLYPH;
  const sizes = map(range(36), createSize);
  const isShownAboveWant = (size: number) => shown(size) >= want;
  const foundIndex = findIndex(sizes, isShownAboveWant);
  if (foundIndex < 0) return maxBy(sizes, shown) ?? sizes[0];
  if (foundIndex === 0) return sizes[0];
  const halve = ([low, high]: number[]) =>
    shown((low + high) / 2) >= want ? [low, (low + high) / 2] : [(low + high) / 2, high];
  return reduce(range(5), halve, [sizes[foundIndex - 1], sizes[foundIndex]])[1];
}
