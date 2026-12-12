import { cva } from "class-variance-authority";

export const conceptFootnote = {
  root: cva("mt-16 space-y-8 pb-16"),
  triggerLabel: cva("flex items-center gap-2.5 text-sm"),
  noteBar: cva("mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-line pb-4"),
  readMore: cva("text-xs font-semibold text-primary underline underline-offset-4"),
  grid: cva("grid grid-cols-1 gap-3 md:grid-cols-2"),
  cardHead: cva("mb-1.5 flex items-center justify-between gap-2"),
  kind: cva("rounded-full bg-elevated px-2.5 py-0.5 text-[11px] font-semibold text-ink"),
  label: cva("text-right text-xs font-semibold text-primary"),
  formula: cva("my-2 rounded-xl bg-surface px-3 py-1.5 text-sm"),
};
