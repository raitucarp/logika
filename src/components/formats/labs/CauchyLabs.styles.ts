import { cva } from "class-variance-authority";

/** Looks used only by the Cauchy-sequence labs (Bapa Lodo's sasando workshop on Rote). */
export const cauchy = {
  row: cva("flex flex-wrap items-center gap-2"),
  panel: cva("space-y-3"),
  note: cva("rounded-2xl bg-elevated p-4 text-sm leading-relaxed text-ink-soft"),
  texBox: cva("overflow-x-auto rounded-xl bg-elevated px-3 py-2 text-center text-xs sm:text-sm"),
  /** Warm board behind the charts: pale lontar leaf by day, dark palm wood by night. */
  board: cva("overflow-hidden rounded-2xl border border-line bg-[#f6ead2] p-1 dark:bg-[#2a2118]"),
  sliderRow: cva("grid grid-cols-[minmax(4.5rem,auto)_minmax(0,1fr)_auto] items-center gap-3"),
  slider: cva("w-full cursor-pointer accent-[var(--accent-gold)]"),
  value: cva("min-w-10 rounded-lg bg-elevated px-2 py-1 text-center font-mono-code text-sm font-bold text-ink"),
  step: cva("rounded-xl border-[1.5px] p-3 text-sm leading-relaxed text-ink [overflow-wrap:anywhere]", {
    variants: {
      tone: {
        plain: "border-line bg-canvas",
        ok: "border-secondary surface-tint-secondary/12",
        warn: "border-primary surface-tint-primary/10",
        gold: "border-gold surface-tint-gold/12",
      },
    },
    defaultVariants: { tone: "plain" },
  }),
  why: cva("mt-1 block text-xs font-normal leading-relaxed text-ink-muted"),
  verdict: cva("rounded-2xl border p-3 text-sm font-semibold leading-relaxed text-ink [overflow-wrap:anywhere]", {
    variants: {
      ok: {
        true: "border-secondary surface-tint-secondary/12",
        false: "border-primary surface-tint-primary/10",
      },
    },
    defaultVariants: { ok: true },
  }),
  legend: cva("flex flex-wrap items-center gap-3 text-xs text-ink-muted"),
  legendItem: cva("inline-flex items-center gap-1.5"),
  swatch: cva("inline-block h-3.5 w-3.5 rounded-full border-2", {
    variants: {
      kind: {
        term: "border-[#7a4a1c] bg-[#c98a3c]",
        other: "border-[#1f6f68] bg-[#2a9d8f]",
        band: "rounded-sm border-[#2a9d8f] bg-[#2a9d8f]/25",
        pair: "border-[#c0392b] bg-[#e06a4f]",
        f: "border-[#b23a2a] bg-[#e06a4f]",
        g: "border-[#1f6f68] bg-[#2a9d8f]",
        a: "rotate-45 rounded-none border-[#a8761c] bg-[#e2b23c]",
        lub: "rounded-sm border-dashed border-[#a8761c] bg-transparent",
      },
    },
    defaultVariants: { kind: "term" },
  }),
  /** The terms f(0), f(1), … as small chips. */
  terms: cva("grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-4"),
  termItem: cva("rounded-lg border px-2 py-1 text-xs leading-relaxed text-ink [overflow-wrap:anywhere]", {
    variants: { beyond: { true: "border-secondary/60 surface-tint-secondary/8", false: "border-line" } },
    defaultVariants: { beyond: false },
  }),
  /** The table of the tuning steps. */
  table: cva("w-full border-collapse text-left text-xs text-ink"),
  th: cva("border-b border-line px-2 py-1.5 font-semibold text-ink-muted"),
  td: cva("border-b border-line/60 px-2 py-1.5 font-mono-code [overflow-wrap:anywhere]", {
    variants: { now: { true: "bg-gold/15 font-bold", false: "" } },
    defaultVariants: { now: false },
  }),
  tableWrap: cva("overflow-x-auto rounded-xl border border-line"),
};
