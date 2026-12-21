import { cva } from "class-variance-authority";

export const activityHeatmap = {
  header: cva("flex flex-wrap items-start justify-between gap-4"),
  title: cva("font-display text-lg font-bold"),
  description: cva("mt-1 max-w-prose text-sm text-ink-soft"),
  rangeChoice: cva("flex flex-wrap gap-1.5"),
  rangeButton: cva("rounded-full border px-3 py-1 text-xs font-semibold transition-colors", {
    variants: {
      chosen: {
        true: "border-primary bg-primary text-on-accent",
        false: "border-line text-ink-soft hover:border-line-strong hover:text-ink",
      },
    },
  }),
  summary: cva("mt-5 grid grid-cols-3 gap-3"),
  summaryValue: cva("font-display text-2xl font-bold"),
  summaryLabel: cva("text-[11px] text-ink-muted"),
  /** Right-to-left only for the scroll box, so it opens at the newest week; the calendar inside reads left to right. */
  scroller: cva("mt-5 overflow-x-auto pb-2 [direction:rtl]"),
  table: cva("border-separate border-spacing-[3px] text-[10px] text-ink-muted [direction:ltr] mr-auto"),
  monthLabel: cva("h-4 whitespace-nowrap text-left font-normal"),
  weekdayLabel: cva("pr-1 text-left font-normal", {
    variants: { shown: { true: "", false: "[&>span]:invisible" } },
  }),
  /** The table cell keeps table layout; the square inside it carries the shade. */
  cellSlot: cva(
    "size-3 rounded-[3px] p-0 text-center align-middle outline-none focus-visible:ring-2 focus-visible:ring-gold"
  ),
  /** Busier days get a darker and a larger square, so the shade is not the only cue. */
  cell: cva("mx-auto block rounded-[2px]", {
    variants: {
      level: {
        0: "size-1.5 bg-ink/15",
        1: "size-2 bg-primary/35",
        2: "size-2.5 bg-primary/55",
        3: "size-3 bg-primary/75",
        4: "size-3 bg-primary ring-1 ring-ink/40 ring-inset",
      },
      selected: { true: "outline-2 outline-offset-1 outline-gold", false: "" },
    },
  }),
  footer: cva("mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-ink-soft"),
  detail: cva("min-h-5 font-semibold text-ink"),
  legend: cva("flex items-center gap-1.5 text-[11px] text-ink-muted"),
  note: cva("mt-3 text-[11px] text-ink-muted"),
};
