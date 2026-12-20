import { cva } from "class-variance-authority";

/** Looks used only by the real-line labs (the carpenters of a tongkonan in Toraja). */
export const realLine = {
  layout: cva("grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]"),
  row: cva("flex flex-wrap items-center gap-2"),
  panel: cva("space-y-3"),
  note: cva("rounded-2xl bg-elevated p-4 text-sm leading-relaxed text-ink-soft"),
  texBox: cva("overflow-x-auto rounded-xl bg-elevated px-3 py-2 text-center text-xs sm:text-sm"),
  /** Warm board behind the SVG pictures: pale cut wood by day, dark wood by night. */
  board: cva("overflow-x-auto rounded-2xl border border-line bg-[#f4e7cf] p-2 dark:bg-[#2b2118]"),
  sliderRow: cva("grid grid-cols-[minmax(4.5rem,auto)_minmax(0,1fr)_auto] items-center gap-3"),
  slider: cva("w-full cursor-pointer accent-[var(--accent-gold)]"),
  value: cva("min-w-10 rounded-lg bg-elevated px-2 py-1 text-center font-mono-code text-sm font-bold text-ink"),
  entry: cva(
    "w-28 rounded-lg border border-line bg-canvas px-2 py-1 text-center font-mono-code text-sm font-bold text-ink focus:border-gold focus:outline-none"
  ),
  entryRow: cva("flex flex-wrap items-center gap-3 text-sm text-ink"),
  step: cva("rounded-xl border-[1.5px] p-3 text-sm leading-relaxed text-ink [overflow-wrap:anywhere]", {
    variants: {
      tone: {
        plain: "border-line bg-canvas",
        inside: "border-secondary surface-tint-secondary/12",
        bound: "border-gold surface-tint-gold/12",
        warn: "border-primary surface-tint-primary/10",
      },
    },
    defaultVariants: { tone: "plain" },
  }),
  verdict: cva(
    "rounded-2xl border border-gold p-3 text-sm font-semibold leading-relaxed text-ink surface-tint-gold/12"
  ),
  legend: cva("flex flex-wrap items-center gap-3 text-xs text-ink-muted"),
  legendItem: cva("inline-flex items-center gap-1.5"),
  swatch: cva("inline-block h-3.5 w-3.5 rounded-sm border-2", {
    variants: {
      kind: {
        floor: "border-[#8a5a32] bg-[#e8cfa4]",
        firstPanel: "border-[#9e2b22] bg-[#c0473a]/70",
        secondPanel: "border-[#7a5a12] bg-[#e2b23c]/70",
        overlap: "border-[#b8561c] bg-[#e98a3a]",
        uncovered: "border-dashed border-[#1f7f78] bg-transparent",
        inside: "rounded-full border-[#1f7f78] bg-[#2a9d8f]",
        bound: "rounded-full border-[#a8761c] bg-[#e2b23c]",
        gap: "rounded-full border-dashed border-ink-muted bg-transparent",
      },
    },
    defaultVariants: { kind: "floor" },
  }),
  trail: cva("grid grid-cols-1 gap-1.5 sm:grid-cols-2"),
  trailItem: cva("rounded-lg border px-2.5 py-1.5 text-xs leading-relaxed text-ink", {
    variants: { now: { true: "border-gold ring-2 ring-gold/50", false: "border-line" } },
    defaultVariants: { now: false },
  }),
};
