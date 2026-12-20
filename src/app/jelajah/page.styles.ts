import { cva } from "class-variance-authority";

export const explore = {
  grid: cva("grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"),
  card: cva("paper-card flex flex-col justify-between gap-5 rounded-3xl p-6", {
    variants: {
      live: {
        true: "paper-card-interactive ambient-surface-gradient",
        false: "border-dashed! border-ink-muted/45! shadow-none!",
      },
    },
    defaultVariants: { live: false },
  }),
  stage: cva("font-mono-code text-xs font-bold text-primary"),
  status: cva("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase", {
    variants: {
      live: {
        true: "bg-secondary/16 text-secondary",
        false: "bg-elevated text-ink-muted",
      },
    },
    defaultVariants: { live: false },
  }),
  sectionLink: cva(
    "flex items-center justify-between rounded-xl bg-elevated px-3.5 py-2.5 text-xs font-semibold text-ink transition-colors hover:opacity-85"
  ),
  footer: cva("text-xs text-ink-muted"),
  openLink: cva("font-semibold text-primary underline underline-offset-4"),
};
