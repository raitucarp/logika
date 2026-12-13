import { cva } from "class-variance-authority";

export const realmCodex = {
  root: cva("scroll-mt-20 border-b border-line px-4 py-12 sm:px-6 lg:px-10 lg:py-16 2xl:px-16"),
  grid: cva("grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14"),
  image: cva("art-adaptive aspect-[16/9] w-full rounded-3xl border border-line object-cover shadow-sm"),
  eyebrow: cva("text-xs font-bold uppercase tracking-[0.2em] text-gold"),
  icon: cva("flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2", {
    variants: {
      live: {
        true: "border-surface bg-primary text-white shadow-sm",
        false: "border-dashed border-line-strong bg-elevated text-ink-muted",
      },
    },
    defaultVariants: { live: false },
  }),
  badge: cva("text-[12px] font-bold uppercase tracking-[0.14em]", {
    variants: { live: { true: "text-primary", false: "text-ink-muted" } },
    defaultVariants: { live: false },
  }),
  title: cva("font-display text-3xl font-bold leading-tight sm:text-4xl"),
  subject: cva("mt-2 text-sm font-semibold text-secondary"),
  body: cva("mt-3 text-base leading-relaxed text-ink-soft"),
  stats: cva("grid grid-cols-1 gap-3 sm:grid-cols-3"),
  stat: cva("paper-inset rounded-2xl px-4 py-3"),
  statLabel: cva("text-xs text-ink-muted"),
  statValue: cva("mt-0.5 text-sm font-semibold"),
  heading: cva("mb-4 font-display text-xl font-bold"),
  quests: cva("grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-3"),
  quest: cva(
    "paper-card group flex flex-col gap-1 rounded-2xl p-4 transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
  ),
  questName: cva("text-xs font-bold uppercase tracking-wider text-gold"),
  questTitle: cva("font-display text-lg font-bold leading-snug group-hover:text-primary"),
  questMeta: cva("mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-ink-muted"),
  enter: cva(
    "mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white shadow-sm transition-transform hover:scale-[1.02]"
  ),
  locked: cva("paper-inset mb-6 rounded-2xl p-5 text-sm leading-relaxed text-ink-soft"),
  neighbours: cva("flex flex-wrap gap-2.5"),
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
