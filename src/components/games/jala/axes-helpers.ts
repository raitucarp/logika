/**
 * The two coordinate axes as structures: jetty posts (first coordinate, A) on
 * the left edge of the bay and the bridge with its spans (second coordinate,
 * B) on the back edge. Each post and span carries its own value in its sign.
 * The two name signs sit side by side above the posts and the bridge, so
 * the composition stays narrow whatever the text size.
 */
export const WOOD = "#7a5236";

/** Hovered post and span signs grow by this much. */
export const BOOST = 1.35;

export const NAME_GAP = 0.12;

/** Screen distance between neighbouring signs: across and up or down. */
export const SIGN_SPACING_X = Math.SQRT1_2;

export const SIGN_SPACING_Y = 1 / Math.sqrt(6);
