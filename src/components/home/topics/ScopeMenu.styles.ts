import { cva } from "class-variance-authority";

export const scopeMenu = {
  root: cva("relative inline-flex"),
  trigger: cva(
    "inline-flex items-center gap-1 rounded-full border border-secondary/30 bg-secondary/10 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-secondary transition-colors hover:bg-secondary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary/50"
  ),
  menu: cva(
    "absolute left-0 top-full z-30 mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-line bg-elevated normal-case tracking-normal shadow-xl"
  ),
  heading: cva("border-b border-line px-4 py-2.5 text-xs font-semibold text-ink-muted"),
  list: cva("max-h-[min(26rem,60vh)] overflow-y-auto py-1.5"),
  group: cva("px-4 pb-1 pt-3 text-xs font-bold uppercase tracking-wider text-ink-muted"),
  item: cva("flex w-full items-center justify-between gap-3 px-4 py-2 text-left text-sm transition-colors", {
    variants: {
      current: {
        true: "bg-secondary/10 font-semibold text-secondary",
        false: "text-ink-primary hover:bg-black/5 dark:hover:bg-white/5",
      },
      live: { true: "", false: "text-ink-muted" },
    },
  }),
  badge: cva("shrink-0 rounded-full bg-black/5 px-2 py-0.5 text-xs text-ink-muted dark:bg-white/10"),
};
