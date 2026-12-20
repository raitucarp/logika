import { cva } from "class-variance-authority";

/** Looks used only by the cuts labs (the water gauge of Lake Limboto: teal water, dry wood, gold floods). */
export const cut = {
  row: cva("flex flex-wrap items-center gap-2"),
  panel: cva("space-y-3"),
  note: cva("rounded-2xl bg-elevated p-4 text-sm leading-relaxed text-ink-soft"),
  texBox: cva("overflow-x-auto rounded-xl bg-elevated px-3 py-2 text-center text-xs sm:text-sm"),
  /** Pale lake-and-wood board behind the number lines, by day and by night. */
  board: cva("overflow-x-auto rounded-2xl border border-line bg-[#f3ead8] p-2 dark:bg-[#22201a]"),
  svg: cva("block h-auto w-full"),
  check: cva(
    "flex items-start gap-2 rounded-xl border-[1.5px] p-3 text-sm leading-relaxed text-ink [overflow-wrap:anywhere]",
    {
      variants: {
        tone: {
          ok: "border-secondary surface-tint-secondary/12",
          fail: "border-primary surface-tint-primary/10",
          skip: "border-line bg-canvas",
        },
      },
      defaultVariants: { tone: "skip" },
    }
  ),
  checkIcon: cva("mt-0.5 h-4 w-4 shrink-0", {
    variants: { tone: { ok: "text-secondary", fail: "text-primary", skip: "text-ink-muted" } },
    defaultVariants: { tone: "skip" },
  }),
  checkLabel: cva("block text-xs font-bold uppercase tracking-wider text-ink-muted"),
  verdict: cva("rounded-2xl border p-3 text-sm font-semibold leading-relaxed text-ink", {
    variants: {
      ok: {
        true: "border-secondary surface-tint-secondary/12",
        false: "border-primary surface-tint-primary/10",
      },
    },
    defaultVariants: { ok: true },
  }),
  step: cva("rounded-xl border-[1.5px] p-3 text-sm leading-relaxed text-ink [overflow-wrap:anywhere]", {
    variants: {
      tone: {
        plain: "border-line bg-canvas",
        water: "border-secondary surface-tint-secondary/12",
        gold: "border-gold surface-tint-gold/12",
        warn: "border-primary surface-tint-primary/10",
      },
    },
    defaultVariants: { tone: "plain" },
  }),
  entry: cva(
    "w-28 rounded-lg border border-line bg-canvas px-2 py-1 text-center font-mono-code text-sm font-bold text-ink focus:border-gold focus:outline-none"
  ),
  entryRow: cva("flex flex-wrap items-center gap-3 text-sm text-ink"),
  legend: cva("flex flex-wrap items-center gap-3 text-xs text-ink-muted"),
  legendItem: cva("inline-flex items-center gap-1.5"),
  swatch: cva("inline-block h-3.5 w-3.5 rounded-full border-2", {
    variants: {
      kind: {
        member: "border-[#1f7f78] bg-[#2a9d8f]",
        outside: "border-[#8a7a66] bg-transparent",
        endIn: "border-[#1f4f6b] bg-[#1f4f6b]",
        endOut: "border-[#1f4f6b] bg-[#f3ead8] dark:bg-[#22201a]",
      },
    },
    defaultVariants: { kind: "member" },
  }),
  tabs: cva("flex flex-wrap gap-2 border-b border-line pb-3"),
  pickers: cva("grid grid-cols-1 gap-3 sm:grid-cols-2"),
  pickerBox: cva("space-y-2 rounded-xl border border-line bg-canvas p-3"),
};
