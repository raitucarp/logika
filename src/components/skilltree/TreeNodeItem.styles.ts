import { cva } from "class-variance-authority";

/**
 * SVG paint for skill-tree nodes. Lit/completed parts take the sector accent
 * colour from data (JSX attribute); these recipes only cover palette fallbacks.
 * CSS classes beat SVG presentation attributes, so lit states add no paint.
 */
export const treeNode = {
  root: cva("cursor-pointer focus:outline-none"),
  focusRing: cva("stroke-gold"),
  halo: cva("", {
    variants: { lit: { true: "", false: "stroke-line-strong" } },
    defaultVariants: { lit: false },
  }),
  core: cva("", {
    variants: {
      state: { completed: "", unlocked: "fill-surface", locked: "fill-elevated" },
      lit: { true: "", false: "" },
    },
    compoundVariants: [
      { lit: false, state: "unlocked", class: "stroke-line-strong" },
      { lit: false, state: "locked", class: "stroke-line" },
    ],
    defaultVariants: { state: "locked", lit: false },
  }),
  pip: cva("", {
    variants: {
      state: {
        completed: "fill-surface opacity-95",
        unlocked: "opacity-85",
        locked: "fill-ink-muted opacity-42",
      },
    },
    defaultVariants: { state: "locked" },
  }),
  plate: cva("fill-surface", {
    variants: { lit: { true: "", false: "stroke-line-strong" } },
    defaultVariants: { lit: false },
  }),
  label: cva("fill-ink"),
};
