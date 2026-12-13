import { cva } from "class-variance-authority";

export const footerTopicIndex = {
  heading: cva("mb-5 text-xs font-semibold uppercase tracking-wider text-ink-muted"),
  partTitle: cva("font-display text-lg font-bold text-ink hover:text-primary hover:underline"),
  grid: cva("mt-4 grid grid-cols-1 gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3"),
  chapterNo: cva("text-[11px] font-semibold uppercase tracking-wider text-secondary"),
  chapterTitle: cva("mt-0.5 font-display text-base font-bold text-ink"),
  list: cva("mt-3 space-y-2"),
  item: cva("flex items-baseline gap-2.5"),
  soonItem: cva("text-ink-muted"),
  num: cva("w-5 shrink-0 text-right font-mono text-xs tabular-nums text-ink-muted"),
  link: cva("text-ink-soft hover:text-primary hover:underline"),
};
