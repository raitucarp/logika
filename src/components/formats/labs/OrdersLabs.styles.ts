import { cva } from "class-variance-authority";
import { DRAWN_NODE_LOOKS } from "./drawn-node-focus";

/** Looks used only by the orders labs ("Tangga Candi Berundak"); the arrow-graph looks come from `prop`. */
export const order = {
  classGrid: cva("grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3"),
  classChip: cva(
    "flex cursor-pointer flex-col items-start gap-0.5 rounded-xl border-[1.5px] px-3 py-2 text-left transition-all",
    {
      variants: {
        earned: {
          true: "border-secondary surface-tint-secondary/12",
          false: "border-line bg-canvas opacity-80",
        },
        focused: { true: "ring-2 ring-gold ring-offset-1 ring-offset-surface", false: "" },
      },
      defaultVariants: { earned: false, focused: false },
    }
  ),
  closureRow: cva("flex flex-wrap items-center gap-2 rounded-xl bg-elevated px-3 py-2"),
  failLine: cva("font-semibold text-primary"),
  hasseFrame: cva("space-y-2 rounded-2xl border border-line bg-canvas p-3"),
  hasseSvg: cva("h-auto w-full select-none"),
  hasseNode: cva(DRAWN_NODE_LOOKS.pressable),
  verdict: cva("space-y-2 rounded-2xl border p-4 text-sm leading-relaxed", {
    variants: {
      tone: {
        idle: "border-line bg-elevated text-ink-soft",
        comparable: "border-secondary surface-tint-secondary/10 text-ink",
        incomparable: "border-primary surface-tint-primary/10 text-ink",
        same: "border-gold surface-tint-gold/10 text-ink",
      },
    },
    defaultVariants: { tone: "idle" },
  }),
  verdictTag: cva("inline-block rounded-full px-2.5 py-0.5 text-xs font-bold", {
    variants: {
      tone: {
        comparable: "bg-secondary text-on-accent",
        incomparable: "bg-primary text-on-accent",
        same: "bg-gold text-slate-950",
      },
    },
    defaultVariants: { tone: "comparable" },
  }),
  formula: cva("overflow-x-auto rounded-xl bg-surface px-3 py-2 text-center text-base"),
  stoneLists: cva("grid grid-cols-1 gap-2 sm:grid-cols-3"),
  stoneList: cva("space-y-1 rounded-xl border px-3 py-2 text-sm", {
    variants: {
      tone: {
        above: "border-gold surface-tint-gold/10",
        below: "border-secondary surface-tint-secondary/10",
        apart: "border-line bg-canvas",
      },
    },
    defaultVariants: { tone: "apart" },
  }),
  stoneChips: cva("flex flex-wrap gap-1.5"),
  stoneChip: cva("rounded-lg bg-surface px-2 py-0.5 font-mono-code text-xs font-bold text-ink"),
};
