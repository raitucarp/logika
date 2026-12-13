import { cva } from "class-variance-authority";

export const home = {
  hero: cva("almanac-hero-mesh relative overflow-hidden border-b border-line"),
  heroGrid: cva(
    "mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12"
  ),
  heroCopy: cva("space-y-6 lg:col-span-7"),
  ctas: cva("flex flex-wrap items-center gap-3 pt-2"),
  heroMedia: cva("relative overflow-hidden rounded-[1.4rem]"),
  heroCaption: cva(
    "absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/92 via-black/72 to-transparent px-4 pb-3.5 pt-8 text-xs text-white [text-shadow:0_1px_6px_rgba(0,0,0,0.75)]"
  ),
  topicsHeader: cva("mb-8 flex flex-wrap items-end justify-between gap-4"),
  allLink: cva("text-sm font-semibold text-primary underline underline-offset-4"),
  // Two cards a row on tablets, three on laptops and four on wide screens.
  grid: cva("grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"),
  cardMedia: cva("relative h-48 overflow-hidden sm:h-40"),
  partTag: cva("absolute bottom-3 left-4 text-[11px]"),
  cardBody: cva("flex flex-1 flex-col justify-between space-y-4 p-5"),
  cardTitle: cva("font-display text-xl font-bold leading-snug sm:text-lg"),
  cardSummary: cva("mt-2 line-clamp-4"),
  cardFooter: cva("flex-wrap gap-x-3 gap-y-1"),
  cardCta: cva("inline-flex items-center gap-1.5 whitespace-nowrap font-semibold text-primary"),
  cardPoints: cva("whitespace-nowrap font-semibold text-gold"),
};
