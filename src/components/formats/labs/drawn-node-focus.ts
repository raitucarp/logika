/**
 * Keyboard focus on a drawn node: an SVG group that acts as a button.
 *
 * The browser outline is switched off because browsers draw it unevenly (or not at all) on SVG groups.
 * In its place, four solid 2 px shadows in the accent colour trace the node's own silhouette, so the
 * same rule works for discs, plates and roofs alike. Accent on paper is 5.2:1 or more in every palette,
 * well above the 3:1 a focus indicator needs. Only `:focus-visible` shows it, so a tap or click does not.
 */
export const DRAWN_NODE_FOCUS =
  "outline-none focus-visible:[filter:drop-shadow(2px_0_0_var(--accent-primary))_drop-shadow(-2px_0_0_var(--accent-primary))_drop-shadow(0_2px_0_var(--accent-primary))_drop-shadow(0_-2px_0_var(--accent-primary))]";

/** A drawn node that answers a press, and one that only shows. */
export const DRAWN_NODE_LOOKS = {
  pressable: `${DRAWN_NODE_FOCUS} cursor-pointer`,
  still: "outline-none",
} as const;
