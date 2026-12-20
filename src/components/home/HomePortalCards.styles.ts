import { cva } from "class-variance-authority";

export const homePortal = {
  grid: cva("grid grid-cols-1 gap-6 lg:grid-cols-12"),
  mapCard: cva("relative flex min-h-[260px] items-end lg:col-span-7"),
  mapScrim: cva("absolute inset-0 bg-gradient-to-t from-black/92 via-black/68 to-black/20"),
  mapBody: cva("relative space-y-2 p-6 text-white sm:p-8 [text-shadow:0_1px_8px_rgba(0,0,0,0.7)]"),
  mapBadge: cva(
    "inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/65 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-200 backdrop-blur-sm"
  ),
  mapCallToAction: cva("inline-flex items-center gap-1.5 pt-1 text-sm font-semibold text-amber-200"),
  progressCard: cva("flex flex-col justify-between gap-6 lg:col-span-5"),
  progressBadge: cva("inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold"),
  /** Matches the original CTA: no drop shadow, slightly stronger hover zoom. */
  profileCallToAction: cva("shadow-none hover:scale-[1.03]"),
};
