import { cva } from "class-variance-authority";
import { DRAWN_NODE_FOCUS } from "./drawn-node-focus";

/** Looks used only by the kinds-of-functions labs ("Saf Penari Saman"); layout looks come from `prop`. */
export const functionKind = {
  diagramSvg: cva("h-auto w-full select-none"),
  node: cva(DRAWN_NODE_FOCUS, {
    variants: { readOnly: { true: "cursor-default", false: "cursor-pointer" } },
    defaultVariants: { readOnly: false },
  }),
  sizeRow: cva("flex flex-wrap items-center gap-1.5"),
  stepper: cva(
    "cursor-pointer rounded-lg border border-line bg-canvas px-2.5 py-1 text-xs font-bold text-ink transition-all disabled:cursor-not-allowed disabled:opacity-40"
  ),
  lamps: cva("grid grid-cols-1 gap-2 sm:grid-cols-3"),
  lamp: cva("flex flex-col gap-1.5 rounded-2xl border-[1.5px] p-3 text-sm leading-relaxed", {
    variants: {
      lit: {
        true: "border-secondary surface-tint-secondary/12 text-ink",
        false: "border-line bg-canvas text-ink-soft",
      },
    },
    defaultVariants: { lit: false },
  }),
  lampHead: cva("flex items-center justify-between gap-2"),
  lampName: cva("font-display text-sm font-bold text-ink"),
  lampBulb: cva("h-3.5 w-3.5 shrink-0 rounded-full", {
    variants: {
      lit: {
        true: "bg-gold shadow-[0_0_10px_3px_rgba(230,190,92,0.75)]",
        false: "bg-line-strong",
      },
    },
    defaultVariants: { lit: false },
  }),
  lampTag: cva("rounded-full px-2.5 py-0.5 text-xs font-bold", {
    variants: { lit: { true: "bg-secondary text-on-accent", false: "bg-primary text-on-accent" } },
    defaultVariants: { lit: false },
  }),
  texBox: cva("space-y-1 overflow-x-auto rounded-xl bg-elevated px-3 py-2 text-xs sm:text-sm"),
  legend: cva("flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-ink-muted"),
  legendItem: cva("inline-flex items-center gap-1.5"),
  legendDot: cva("inline-block h-3 w-3 rounded-full border-2", {
    variants: {
      tone: {
        hit: "border-secondary bg-surface",
        outside: "border-dashed border-secondary bg-surface",
        miss: "border-primary bg-surface",
        collide: "border-gold bg-gold/40",
      },
    },
    defaultVariants: { tone: "hit" },
  }),
  stripScroll: cva("overflow-x-auto"),
  stripSvg: cva("h-auto w-full min-w-[520px] select-none"),
};
