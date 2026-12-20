import { cva } from "class-variance-authority";

export const formatPage = {
  bar: cva("border-b border-line bg-surface/78 py-2.5"),
  barInner: cva("mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 text-xs sm:px-6"),
  crumbs: cva("flex flex-wrap items-center gap-1.5 text-ink-muted"),
  sectionLink: cva("font-medium text-ink hover:underline"),
  tableOfContentsLink: cva("text-[11px] font-semibold text-ink-soft underline underline-offset-4"),
};
