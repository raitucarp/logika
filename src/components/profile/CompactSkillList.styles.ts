import { cva } from "class-variance-authority";

export const skillList = {
  timeline: cva(
    "relative space-y-8 pl-6 sm:pl-8 before:absolute before:bottom-3 before:left-2.5 before:top-3 before:w-0.5 before:bg-line-strong before:content-[''] sm:before:left-3"
  ),
  node: cva(
    "absolute -left-[25px] flex h-5 w-5 items-center justify-center rounded-full border-2 sm:-left-[31px]",
    {
      variants: {
        state: {
          started: "top-5 border-surface bg-secondary",
          fresh: "top-5 border-surface bg-primary",
          upcoming: "top-4 border-line-strong bg-elevated",
        },
      },
      defaultVariants: { state: "fresh" },
    }
  ),
  header: cva("mb-4 flex flex-wrap items-center justify-between gap-3"),
  open: cva(
    "inline-flex items-center gap-1 rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-white"
  ),
  formats: cva("grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-8"),
  format: cva(
    "flex flex-col items-center justify-between gap-1 rounded-xl border p-2.5 text-center transition-all hover:-translate-y-0.5",
    {
      variants: {
        done: {
          true: "border-secondary surface-tint-secondary/18",
          false: "border-line bg-surface",
        },
      },
      defaultVariants: { done: false },
    }
  ),
  formatIndex: cva("text-[10px] font-bold", {
    variants: { done: { true: "text-secondary", false: "text-ink-muted" } },
    defaultVariants: { done: false },
  }),
  formatTitle: cva("line-clamp-2 text-[11px] font-medium leading-tight"),
  upcoming: cva(
    "flex items-center gap-3 rounded-2xl border border-dashed border-line-strong bg-elevated p-4"
  ),
};
