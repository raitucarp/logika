import { cva } from "class-variance-authority";
import { eyebrow, flexBox, heading, text } from "@/components/ui/recipes";

export const realmCodex = {
  root: cva("scroll-mt-20 border-b border-line px-4 py-12 sm:px-6 lg:px-10 lg:py-16 2xl:px-16"),
  grid: cva("grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14"),
  image: cva("art-adaptive aspect-[16/9] w-full rounded-3xl border border-line object-cover shadow-sm"),
  eyebrow: cva("text-xs font-bold uppercase tracking-[0.2em] text-gold"),
  icon: cva("flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2", {
    variants: {
      live: {
        true: "border-surface bg-primary text-on-accent shadow-sm",
        false: "border-dashed border-line-strong bg-elevated text-ink-muted",
      },
    },
    defaultVariants: { live: false },
  }),
  badge: cva(eyebrow({ layout: "text", tone: "inherit", size: "label", weight: "bold" }), {
    variants: { live: { true: "text-primary", false: "text-ink-muted" } },
    defaultVariants: { live: false },
  }),
  title: cva("font-display text-3xl font-bold leading-tight sm:text-4xl"),
  subject: cva("mt-2 text-sm font-semibold text-secondary"),
  body: cva("mt-3 text-base leading-relaxed text-ink-soft"),
  statistics: cva("grid grid-cols-1 gap-3 sm:grid-cols-3"),
  statistic: cva("paper-inset rounded-2xl px-4 py-3"),
  statisticLabel: cva("text-xs text-ink-muted"),
  statisticValue: cva(text({ tone: "inherit", leading: "none", weight: "semibold", className: "mt-0.5" })),
  heading: cva(heading({ level: "xl", className: "mb-4" })),
  quests: cva("grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-3"),
  enter: cva(
    "mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-on-accent shadow-sm transition-transform hover:scale-[1.02]"
  ),
  locked: cva("paper-inset mb-6 rounded-2xl p-5 text-sm leading-relaxed text-ink-soft"),
  neighbours: cva(flexBox({ wrap: true, align: "none", gap: "2.5" })),
  neighbour: cva(
    "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
    {
      variants: {
        live: {
          true: "border-primary/40 bg-primary/10 text-primary hover:bg-primary/16",
          false: "border-line-strong bg-surface text-ink-soft hover:bg-black/5 dark:hover:bg-white/5",
        },
      },
      defaultVariants: { live: false },
    }
  ),
};
