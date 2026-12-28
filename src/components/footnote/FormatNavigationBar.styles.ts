import { cva } from "class-variance-authority";
import { iconStyle } from "@/components/ui/recipes";

export const formatNavigation = {
  grid: cva("grid grid-cols-1 items-stretch gap-3 sm:grid-cols-3"),
  card: cva("paper-card paper-card-interactive flex items-center gap-3 rounded-2xl p-4", {
    variants: { align: { start: "", end: "justify-end text-right" } },
    defaultVariants: { align: "start" },
  }),
  arrow: cva(iconStyle({ size: "5", shrink: true }), {
    variants: { tone: { primary: "text-primary", secondary: "text-secondary" } },
    defaultVariants: { tone: "primary" },
  }),
  kicker: cva("text-xs uppercase tracking-wider text-ink-muted"),
  title: cva("truncate text-sm font-semibold"),
  tableOfContents: cva(
    "paper-inset flex flex-col items-center justify-center rounded-2xl p-4 text-center transition-opacity hover:opacity-85"
  ),
  tableOfContentsIcon: cva("mb-1 h-4 w-4 text-ink-muted"),
  tableOfContentsSubtitle: cva("max-w-full truncate text-xs text-ink-muted"),
};
