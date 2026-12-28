import { cva } from "class-variance-authority";
import { button, eyebrow } from "@/components/ui/recipes";

/** "Semua Bab Terbit" as one block per chapter. Nothing slides sideways: a chapter shows one full row of its
 * grid (three compact cards on a phone) and opens the rest in place. */
export const topicRows = {
  list: cva("flex flex-col gap-12"),
  row: cva("scroll-mt-24"),
  head: cva("mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1"),
  titleWrap: cva("flex flex-wrap items-baseline gap-x-3 gap-y-0.5"),
  title: cva("font-display text-xl font-bold leading-snug sm:text-2xl"),
  meta: cva(eyebrow({ layout: "text", tone: "muted", size: "kicker" })),
  seeAll: cva("text-sm font-semibold text-primary underline-offset-4 hover:underline"),
  /** Compact phone cards sit closer together than the full cards. */
  grid: cva("max-sm:gap-3"),
  moreWrap: cva("mt-5 flex justify-center"),
  more: cva(button({ variant: "outline", size: "md", className: "w-full sm:w-auto" })),
};
