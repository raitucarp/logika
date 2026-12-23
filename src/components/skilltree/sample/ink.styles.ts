import { cva } from "class-variance-authority";

/**
 * The five inks. Colours come from the paper's own variables (see sample.styles.ts), so the same classes read as
 * ink on daluang by day and as chalk on deep nila at night. Every word stays readable: even faint pencil is written in
 * the full pencil colour, and only its shape is dashed and lighter.
 */
/** Line widths are in screen pixels, whatever the stamp's size, so a faint pencil seal stays as visible as a stamp. */
const SHAPE_INK = {
  "pensil-samar":
    "fill-[color-mix(in_oklab,var(--tree-pencil)_8%,transparent)] stroke-[var(--tree-pencil)] [stroke-dasharray:4_3] [stroke-width:1.6]",
  pensil:
    "fill-[color-mix(in_oklab,var(--tree-pencil)_14%,transparent)] stroke-[var(--tree-pencil)] [stroke-width:1.8]",
  "tinta-encer":
    "fill-[color-mix(in_oklab,var(--tree-ink)_22%,transparent)] stroke-[color-mix(in_oklab,var(--tree-ink)_72%,transparent)] [stroke-width:2]",
  "tinta-penuh": "fill-[var(--tree-ink)] stroke-[var(--tree-ink)] [stroke-width:1.5]",
  prada: "fill-[var(--tree-ink)] stroke-[var(--tree-prada)] [stroke-width:3]",
} as const;

/** Chapter dots in a far cluster are small, so their lines are thinner. */
const DOT_INK = {
  "pensil-samar":
    "fill-[color-mix(in_oklab,var(--tree-pencil)_28%,transparent)] stroke-[var(--tree-pencil)] [stroke-width:1.2]",
  pensil:
    "fill-[color-mix(in_oklab,var(--tree-pencil)_30%,transparent)] stroke-[var(--tree-pencil)] [stroke-width:1.8]",
  "tinta-encer":
    "fill-[color-mix(in_oklab,var(--tree-ink)_30%,transparent)] stroke-[var(--tree-ink)] [stroke-width:1.2]",
  "tinta-penuh": "fill-[var(--tree-ink)] stroke-[var(--tree-ink)] [stroke-width:1]",
  prada: "fill-[var(--tree-ink)] stroke-[var(--tree-prada)] [stroke-width:2.4]",
} as const;

const MARK_INK = {
  "pensil-samar": "text-[var(--tree-pencil)] opacity-75",
  pensil: "text-[var(--tree-pencil)]",
  "tinta-encer": "text-[var(--tree-ink)]",
  "tinta-penuh": "text-[var(--tree-paper)]",
  prada: "text-[var(--tree-prada)]",
} as const;

const WORD_INK = {
  "pensil-samar": "text-[var(--tree-pencil)] italic",
  pensil: "text-[var(--tree-pencil)]",
  "tinta-encer": "text-[color-mix(in_oklab,var(--tree-ink)_82%,var(--tree-paper))]",
  "tinta-penuh": "text-[var(--tree-ink)]",
  prada: "text-[var(--tree-ink)]",
} as const;

export const inkLooks = {
  /** A stamp's or seal's carved outline. */
  shape: cva("transition-[fill,stroke] duration-300 [vector-effect:non-scaling-stroke]", {
    variants: { ink: SHAPE_INK },
    defaultVariants: { ink: "pensil-samar" },
  }),
  /** The red ring a chosen node and its path are marked with, like a scribe's rubric. */
  rubric: cva("fill-none stroke-[var(--tree-rubric)] transition-opacity duration-300", {
    variants: {
      mark: { chosen: "opacity-100 [stroke-width:5]", path: "opacity-80 [stroke-width:3]", none: "opacity-0" },
    },
    defaultVariants: { mark: "none" },
  }),
  /** The icon or glyph carved into a stamp. */
  mark: cva("transition-colors duration-300", {
    variants: { ink: MARK_INK },
    defaultVariants: { ink: "pensil-samar" },
  }),
  /** Words written beside a node. */
  words: cva("transition-colors duration-300", {
    variants: { ink: WORD_INK },
    defaultVariants: { ink: "pensil-samar" },
  }),
  /** A link as a brush stroke: quiet by default, inked between earned nodes, red along the chosen path. */
  stroke: cva("transition-[fill,opacity] duration-300", {
    variants: {
      tone: {
        quiet: "fill-[color-mix(in_oklab,var(--tree-ink)_42%,transparent)]",
        inked: "fill-[color-mix(in_oklab,var(--tree-ink)_78%,transparent)]",
        dim: "fill-[color-mix(in_oklab,var(--tree-ink)_14%,transparent)]",
        hushed: "fill-[color-mix(in_oklab,var(--tree-ink)_35%,transparent)]",
        lit: "fill-[color-mix(in_oklab,var(--tree-rubric)_88%,transparent)]",
      },
      alternative: { true: "opacity-60", false: "" },
    },
    defaultVariants: { tone: "quiet", alternative: false },
  }),
  /** A chapter dot inside a far cluster. */
  dot: cva("transition-[fill,stroke] duration-300", {
    variants: { ink: DOT_INK },
    defaultVariants: { ink: "pensil-samar" },
  }),
};
