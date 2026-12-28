import { cva } from "class-variance-authority";
import { flexBox } from "@/components/ui/recipes";

export const learnMore = {
  header: cva("space-y-6 border-b border-line pb-8"),
  headerRow: cva(flexBox({ wrap: true, align: "start", justify: "between", gap: "4" })),
  toggle: cva(
    "inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line-strong bg-surface px-4 py-2 text-xs font-semibold text-ink hover:bg-black/5 dark:hover:bg-white/5"
  ),
  external: cva(
    "inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-on-accent hover:opacity-90"
  ),
  sourceTitle: cva("text-xs font-bold uppercase tracking-wider text-primary"),
  paragraph: cva("text-base leading-[1.85] text-ink"),
  formula: cva("", {
    variants: {
      tone: {
        canvas: "rounded-xl bg-canvas px-4 py-1.5",
        compact: "rounded-lg bg-canvas px-3 py-1.5",
        surface: "rounded-xl border border-line bg-surface px-4 py-2",
      },
    },
    defaultVariants: { tone: "canvas" },
  }),
  badge: cva("rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider", {
    variants: {
      highlight: {
        true: "bg-primary/15 text-primary",
        false: "bg-elevated text-ink",
      },
    },
    defaultVariants: { highlight: false },
  }),
  tag: cva("rounded-full bg-canvas px-2 py-0.5 text-[10px] font-semibold text-ink-muted"),
};
