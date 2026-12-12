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
  partTag: cva("absolute bottom-3 left-4 text-[11px]"),
  cardBody: cva("flex flex-1 flex-col justify-between space-y-4 p-6 sm:p-7"),
  cardCta: cva("inline-flex items-center gap-1.5 font-semibold text-primary"),
};
