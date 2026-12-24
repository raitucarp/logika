import { cva } from "class-variance-authority";

export const topicTableOfContentsGrid = {
  progressBar: cva("paper-inset flex flex-wrap items-center justify-between gap-3 rounded-2xl px-5 py-4"),
  startCallToAction: cva(
    "inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-xs font-semibold text-on-accent shadow-sm transition-transform hover:scale-[1.03]"
  ),
  groupSubtitle: cva("mt-0.5 text-xs text-ink-soft sm:text-sm"),
  grid: cva("grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"),
  /** `.paper-card` is unlayered CSS, so the done border needs `!` to win. */
  card: cva("paper-card group flex h-full flex-col overflow-hidden rounded-3xl bg-gradient-to-br", {
    variants: { done: { true: "border-secondary!", false: "" } },
    defaultVariants: { done: false },
  }),
  /** A format the topic does not offer yet: same shape as a card, quieter, and not clickable. */
  pendingCard: cva("paper-card flex h-full cursor-default flex-col overflow-hidden rounded-3xl opacity-75"),
  pendingImage: cva("object-center grayscale"),
  pendingBadge: cva(
    "absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-black/70 px-2.5 py-1 text-[12px] font-semibold text-white backdrop-blur-xs"
  ),
  media: cva("relative h-36 overflow-hidden"),
  scrim: cva("absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent"),
  indexBadge: cva(
    "absolute left-2.5 top-2.5 flex items-center gap-1 rounded-full bg-black/70 px-2.5 py-1 text-[12px] font-bold text-white backdrop-blur-xs"
  ),
  doneBadge: cva("absolute right-2.5 top-2.5 rounded-full bg-secondary p-0.5 text-on-accent"),
  body: cva("flex flex-1 flex-col justify-between gap-3 p-4"),
  formatLabel: cva("mb-1 block text-[12px] font-bold uppercase tracking-[0.14em] text-gold"),
  description: cva("mt-1.5 text-xs leading-relaxed text-ink-soft"),
  xp: cva("inline-flex items-center gap-1 font-semibold text-gold"),
};
