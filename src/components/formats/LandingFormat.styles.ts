import { cva } from "class-variance-authority";

export const landing = {
  hero: cva(
    "almanac-hero-mesh relative grid grid-cols-1 items-center gap-6 rounded-3xl border border-line p-5 sm:p-8 lg:grid-cols-12"
  ),
  kicker: cva(
    "inline-flex items-center gap-1.5 rounded-full bg-primary/14 px-3 py-1 text-[11px] font-semibold tracking-wide text-primary"
  ),
  headline: cva("font-display text-3xl font-bold leading-[1.12] tracking-tight sm:text-4xl"),
  takeaways: cva("grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"),
  takeaway: cva("flex items-start gap-2.5 rounded-xl border border-line bg-surface p-3.5"),
  check: cva("mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-secondary text-on-accent"),
  storyKicker: cva("flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-primary"),
  demo: cva(
    "flex flex-col items-start justify-between gap-3 rounded-2xl border border-line bg-surface px-4 py-3 sm:flex-row sm:items-center"
  ),
  swap: cva(
    "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-on-accent"
  ),
};
