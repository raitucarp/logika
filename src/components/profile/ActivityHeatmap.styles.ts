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
  /** Fixed layout over the full width: every week column gets the same share, so the squares sit in an even grid. */
  table: cva(
    "w-full min-w-[760px] table-fixed border-separate border-spacing-[2px] text-[10px] text-ink-muted [direction:ltr] md:border-spacing-[3px]"
  ),
  weekdayColumn: cva("w-7"),
  /** The month name floats over its column instead of widening it. */
  monthLabel: cva("relative h-4 p-0 font-normal"),
  monthText: cva("absolute bottom-0.5 left-0 whitespace-nowrap"),
  weekdayLabel: cva("pr-1 text-left font-normal", {
    variants: { shown: { true: "", false: "[&>span]:invisible" } },
  }),
  /**
   * The table cell keeps table layout; the square inside it carries the shade. Focus and the chosen day use the
   * darker gold meant for text: the bright gold was under 3:1 on the paper in two palettes.
   */
  cellSlot: cva(
    "rounded-[3px] p-0 align-middle outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold-ink)]"
  ),
  /**
   * Every square fills its cell, so the calendar reads as one tight block; the busiest days also get a rim.
   * Each shade with activity is at least 3:1 against the paper, and an empty day keeps a faint ink rim so it
   * still reads as a square. Neighbouring shades cannot all differ by 3:1, so each cell's label carries its count.
   */
  cell: cva("block rounded-[3px]", {
    variants: {
      inLegend: { true: "size-3", false: "aspect-square w-full" },
      level: {
        0: "bg-ink/12 ring-1 ring-ink/55 ring-inset dark:ring-ink/45",
        1: "bg-primary/70",
        2: "bg-primary/80",
        3: "bg-primary/90",
        4: "bg-primary ring-1 ring-ink/40 ring-inset",
      },
      selected: { true: "outline-2 outline-offset-1 outline-[var(--gold-ink)]", false: "" },
    },
    defaultVariants: { inLegend: false },
  }),
  footer: cva("mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-ink-soft"),
  detail: cva("min-h-5 font-semibold text-ink"),
  legend: cva("flex items-center gap-1.5 text-[11px] text-ink-muted"),
  note: cva("mt-3 text-[11px] text-ink-muted"),
};
