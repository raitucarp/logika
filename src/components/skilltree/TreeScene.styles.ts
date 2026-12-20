import { cva } from "class-variance-authority";

/** The tree's night sky. It sits inside a dark scope, so the palette tokens are the dark ones. */
export const treeScene = {
  svg: cva("pointer-events-none absolute left-0 top-0"),
  auraCore: cva("[stop-color:var(--accent-secondary)] [stop-opacity:0.32]"),
  auraMid: cva("[stop-color:var(--accent-primary)] [stop-opacity:0.08]"),
  auraEdge: cva("[stop-color:var(--bg-canvas)] [stop-opacity:0]"),
  star: cva("", {
    variants: { bright: { true: "fill-gold opacity-90", false: "fill-ink-soft opacity-40" } },
    defaultVariants: { bright: false },
  }),
  ring: cva("fill-none stroke-gold", {
    variants: {
      major: { true: "stroke-[2] opacity-25", false: "stroke-1 opacity-10 [stroke-dasharray:2_10]" },
    },
    defaultVariants: { major: false },
  }),
  rim: cva("fill-none stroke-gold stroke-[3] opacity-30 [stroke-dasharray:1_16] [stroke-linecap:round]"),
  divider: cva("stroke-gold stroke-[1.5] opacity-15 [stroke-dasharray:4_14]"),
  emblemGlow: cva("fill-gold opacity-15 blur-md"),
  emblem: cva("opacity-95"),
  emblemRing: cva("fill-none stroke-gold stroke-[5]"),
  emblemOuter: cva("fill-none stroke-gold stroke-1 opacity-60 [stroke-dasharray:3_5]"),
  realmName: cva(
    "fill-gold font-display text-[19px] font-bold uppercase tracking-[0.12em] [paint-order:stroke] stroke-canvas stroke-[5]"
  ),
};
