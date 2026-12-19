import { cva } from "class-variance-authority";

export const pairOrder = {
  pickRow: cva("flex flex-wrap items-center gap-2"),
  pickLabel: cva("w-24 text-xs font-bold uppercase tracking-wider", {
    variants: { slot: { first: "text-primary", second: "text-secondary" } },
  }),
  swap: cva(
    "inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line-strong bg-surface px-4 py-2 text-xs font-semibold transition-all hover:border-primary"
  ),
  /** Comparison panel: green when the two sides are equal, coral when they differ. */
  panel: cva("space-y-2.5 rounded-2xl border-[1.5px] p-4", {
    variants: {
      verdict: {
        equal: "border-secondary surface-tint-secondary/12",
        different: "border-primary surface-tint-primary/12",
        neutral: "border-line bg-canvas",
      },
    },
    defaultVariants: { verdict: "neutral" },
  }),
  verdict: cva("inline-flex rounded-full px-3 py-1 text-xs font-bold text-on-accent", {
    variants: { equal: { true: "bg-secondary", false: "bg-primary" } },
    defaultVariants: { equal: false },
  }),
  formula: cva("overflow-x-auto text-sm sm:text-base"),
  note: cva("text-xs leading-relaxed text-ink-muted"),
};
