import { cva } from "class-variance-authority";

export const realmPanel = {
  status: cva(
    "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider",
    {
      variants: {
        live: { true: "bg-secondary/16 text-secondary", false: "bg-elevated text-ink-muted" },
      },
      defaultVariants: { live: false },
    }
  ),
  title: cva("mt-2 font-display text-2xl font-bold"),
  stats: cva("grid grid-cols-2 gap-2.5 text-xs"),
  quests: cva("space-y-3 border-t border-line pt-2"),
  questName: cva("text-[11px] font-semibold uppercase tracking-wider text-gold"),
  quest: cva(
    "block rounded-2xl border border-line bg-elevated p-4 transition-all hover:-translate-y-0.5"
  ),
  questHead: cva("flex items-center justify-between gap-2"),
  questTitle: cva("mt-0.5 font-display text-base font-bold"),
  questMeta: cva("mt-2.5 flex items-center justify-between text-xs text-ink-muted"),
  enter: cva(
    "inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary py-2.5 text-sm font-semibold text-white transition-transform hover:scale-[1.02]"
  ),
  fallbackLink: cva("cursor-pointer font-semibold text-primary underline"),
};
