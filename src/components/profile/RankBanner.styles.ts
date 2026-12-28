import { cva } from "class-variance-authority";
import { heading } from "@/components/ui/recipes";

export const rankBanner = {
  layout: cva("grid grid-cols-1 items-center gap-6 md:grid-cols-3"),
  rank: cva("rounded-full bg-gold/18 px-3 py-1 text-xs font-bold uppercase tracking-wider text-gold"),
  pointsLabel: cva("text-sm font-semibold uppercase tracking-wider text-ink-muted"),
  breakdown: cva("flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-soft"),
  breakdownValue: cva("font-semibold text-ink"),
  progressRow: cva("flex justify-between text-xs text-ink-soft"),
  statisticIcon: cva("mx-auto mb-1 h-5 w-5", {
    variants: { tone: { primary: "text-primary", secondary: "text-secondary", gold: "text-gold" } },
    defaultVariants: { tone: "primary" },
  }),
  statisticValue: cva(heading({ level: "2xl" })),
  statisticLabel: cva("text-[11px] text-ink-muted"),
};
