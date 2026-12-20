import { cva } from "class-variance-authority";

/** Looks used only by the integer labs (the slips and balance boxes of the Muncar auction hall). */
export const integer = {
  layout: cva("grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]"),
  row: cva("flex flex-wrap items-center gap-2"),
  panel: cva("space-y-3"),
  note: cva("rounded-2xl bg-elevated p-4 text-sm leading-relaxed text-ink-soft"),
  texBox: cva("overflow-x-auto rounded-xl bg-elevated px-3 py-2 text-center text-sm"),
  /** The ledger board behind the SVG grid: a pale wet-concrete floor, darker at night. */
  board: cva("rounded-2xl border border-line bg-[#efe6d2] p-2 dark:bg-[#2a2620]"),
  /** A slip on the board the learner can click: hover rings it in gold. */
  cellHit: cva("cursor-pointer [&:hover>circle.slip]:stroke-[3] [&:hover>circle.slip]:[stroke:var(--accent-gold)]"),
  step: cva("rounded-xl border-[1.5px] p-3 text-sm leading-relaxed text-ink", {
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
  stepHead: cva("mb-1 block text-xs font-bold tracking-wide text-ink-muted"),
  verdict: cva("rounded-2xl border p-3 text-sm font-semibold leading-relaxed text-ink", {
    variants: {
      ok: {
        true: "border-secondary surface-tint-secondary/12",
        false: "border-primary surface-tint-primary/10",
      },
    },
    defaultVariants: { ok: true },
  }),
  why: cva("mt-1 block text-xs font-normal leading-relaxed text-ink-muted"),
  legend: cva("flex flex-wrap items-center gap-3 text-xs text-ink-muted"),
  legendItem: cva("inline-flex items-center gap-1.5"),
  swatch: cva("inline-block h-3.5 w-3.5 rounded-full border-2", {
    variants: {
      kind: {
        a: "border-primary bg-primary/70",
        b: "border-secondary bg-secondary/70",
        c: "border-gold bg-gold/70",
        start: "border-ink bg-transparent",
        more: "border-dashed border-ink-muted bg-transparent",
        in: "border-[#2f6f9f] bg-[#2f6f9f]/70",
        out: "border-[#c0533a] bg-[#c0533a]/70",
        box: "rounded-sm border-[#8a6a3a] bg-[#c9a46a]/70",
      },
    },
    defaultVariants: { kind: "a" },
  }),
  /** A picked slip's name chip in the readout. */
  chip: cva("mr-1.5 inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-xs font-bold", {
    variants: {
      pick: { a: "bg-primary text-on-accent", b: "bg-secondary text-on-accent", c: "bg-gold text-slate-950" },
    },
    defaultVariants: { pick: "a" },
  }),
  pickers: cva("grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-1"),
  pickerCard: cva("space-y-2 rounded-2xl border border-line bg-canvas p-3"),
  pickerHead: cva("flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-ink"),
  log: cva("w-full border-collapse text-left text-xs sm:text-sm"),
  logHead: cva("border-b border-line px-2 py-1.5 text-xs font-bold text-ink-muted"),
  logCell: cva("border-b border-line/60 px-2 py-1.5 font-mono-code text-ink", {
    variants: { latest: { true: "font-bold", false: "text-ink-soft" } },
    defaultVariants: { latest: false },
  }),
  condRow: cva(
    "grid grid-cols-1 gap-1 rounded-xl border border-line bg-canvas p-3 sm:grid-cols-[9rem_minmax(0,1fr)] sm:items-center"
  ),
};
