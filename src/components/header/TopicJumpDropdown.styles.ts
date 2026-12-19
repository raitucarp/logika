import { cva } from "class-variance-authority";

export const topicJump = {
  root: cva("relative ml-1 min-w-0"),
  trigger: cva(
    "flex max-w-full cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border border-line-strong bg-surface px-3.5 py-1.5 text-sm font-medium transition-colors"
  ),
  menu: cva("paper-card absolute right-0 z-50 mt-2 w-80 rounded-2xl p-2"),
  heading: cva("px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted"),
  list: cva("max-h-72 space-y-1 overflow-y-auto"),
  /** Topic row: `locked` (coming soon), `live` link, or the `current` topic. */
  row: cva("flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm", {
    variants: {
      state: {
        locked: "cursor-not-allowed opacity-45",
        live: "transition-colors hover:bg-black/5 dark:hover:bg-white/5",
        current: "bg-primary/12 transition-colors",
      },
    },
    defaultVariants: { state: "live" },
  }),
  meta: cva("text-[11px] text-ink-muted"),
  soon: cva("shrink-0 text-[10px] text-ink-muted"),
};
