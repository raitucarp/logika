import { cva } from "class-variance-authority";
import { heading } from "@/components/ui/recipes";

export const chapterProgressPanel = {
  root: cva("space-y-6"),
  summary: cva("paper-inset space-y-3 rounded-3xl p-5 sm:p-6"),
  heading: cva(heading({ level: "2xl" })),
  counts: cva("flex flex-wrap gap-x-6 gap-y-1 text-sm font-semibold"),
  count: cva("text-secondary"),
  track: cva("h-2.5 overflow-hidden rounded-full bg-subtle"),
  fill: cva("h-full rounded-full bg-secondary transition-[width] duration-500"),
  note: cva("text-xs text-ink-muted"),
};
