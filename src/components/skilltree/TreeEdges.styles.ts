import { cva } from "class-variance-authority";

/** Prerequisite paths on the night sky (dark palette tokens). */
export const treeEdges = {
  svg: cva("pointer-events-none absolute left-0 top-0 overflow-visible"),
  group: cva("transition-opacity duration-200", {
    variants: { emphasis: { active: "opacity-100", quiet: "opacity-10", faint: "opacity-25", normal: "opacity-100" } },
    defaultVariants: { emphasis: "normal" },
  }),
  socket: cva("fill-none stroke-canvas [stroke-linecap:round]", {
    variants: { strength: { wajib: "stroke-[11] opacity-90", saran: "stroke-[7] opacity-70" } },
    defaultVariants: { strength: "wajib" },
  }),
  glow: cva("fill-none [stroke-linecap:round] blur-[5px]", {
    variants: {
      charge: {
        lit: "stroke-gold stroke-[14] opacity-45",
        traced: "stroke-secondary stroke-[12] opacity-40",
        dark: "stroke-ink-soft stroke-[10] opacity-25",
      },
      emphasis: { active: "stroke-primary! opacity-70", quiet: "", faint: "", normal: "" },
    },
    defaultVariants: { charge: "lit", emphasis: "normal" },
  }),
  line: cva("fill-none [stroke-linecap:round] transition-[stroke-width] duration-200", {
    variants: {
      strength: { wajib: "stroke-[4]", saran: "stroke-[2.5] [stroke-dasharray:8_9]" },
      charge: { lit: "stroke-gold", traced: "stroke-secondary", dark: "stroke-ink-muted/45" },
      emphasis: { active: "stroke-primary! stroke-[6]", quiet: "", faint: "", normal: "" },
    },
    defaultVariants: { strength: "wajib", charge: "dark", emphasis: "normal" },
  }),
  spark: cva("fill-none stroke-ink stroke-[2.5] opacity-80 [stroke-dasharray:3_45] [stroke-linecap:round]"),
  gem: cva("stroke-[2.5] drop-shadow-[0_0_6px_var(--accent-gold)]", {
    variants: {
      charge: {
        lit: "fill-gold stroke-ink",
        traced: "fill-secondary stroke-gold",
        dark: "fill-elevated stroke-gold/70",
      },
    },
    defaultVariants: { charge: "dark" },
  }),
  gemLabel: cva(
    "fill-gold text-[12px] font-bold uppercase tracking-wider [paint-order:stroke] stroke-canvas stroke-[4]"
  ),
};
