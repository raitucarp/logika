import { cva } from "class-variance-authority";

/** Looks used only by the equinumerosity labs (a Sasak begibung: dulang trays, plates and finger bowls on a pandan mat). */
export const equinumerosity = {
  layout: cva("grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]"),
  row: cva("flex flex-wrap items-center gap-2"),
  panel: cva("space-y-3"),
  note: cva("rounded-2xl bg-elevated p-4 text-sm leading-relaxed text-ink-soft"),
  texBox: cva("overflow-x-auto rounded-xl bg-elevated px-3 py-2 text-center text-xs sm:text-sm"),
  /** The pandan mat under the rows of diners and plates. */
  material: cva(
    "overflow-x-auto rounded-2xl border-2 border-[#c9a46a] bg-[#f6ead2] p-2 dark:border-[#7a5a32] dark:bg-[#2b2117]"
  ),
  svg: cva("block h-auto w-full min-w-[300px]"),
  /** A clickable member of a row (an SVG group). */
  node: cva(
    "cursor-pointer outline-none transition-opacity [&:hover_.equ-ring]:opacity-100 [&:focus-visible_.equ-ring]:opacity-100"
  ),
  check: cva("flex items-start gap-2 rounded-xl border-[1.5px] p-3 text-sm leading-relaxed text-ink", {
    variants: {
      tone: {
        ok: "border-secondary surface-tint-secondary/12",
        fail: "border-primary surface-tint-primary/10",
        skip: "border-line bg-canvas text-ink-muted",
      },
    },
    defaultVariants: { tone: "skip" },
  }),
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
  step: cva("rounded-xl border-[1.5px] p-3 text-sm leading-relaxed text-ink", {
    variants: {
      tone: {
        plain: "border-line bg-canvas",
        gold: "border-gold surface-tint-gold/12",
        ok: "border-secondary surface-tint-secondary/12",
        warn: "border-primary surface-tint-primary/10",
      },
    },
    defaultVariants: { tone: "plain" },
  }),
  /** Plate pickers of the tray tabs. */
  pickers: cva("grid grid-cols-1 gap-2 sm:grid-cols-2"),
  picker: cva(
    "flex items-center justify-between gap-2 rounded-xl border border-line bg-canvas px-3 py-1.5 text-xs font-semibold text-ink"
  ),
  select: cva("rounded-lg border border-line bg-surface px-2 py-1 text-xs text-ink"),
  table: cva("w-full min-w-max border-separate border-spacing-1 text-center text-xs"),
  th: cva("whitespace-nowrap rounded-md bg-elevated px-2 py-1 font-semibold text-ink-muted"),
  td: cva("whitespace-nowrap rounded-md px-2 py-1 font-semibold", {
    variants: {
      tone: {
        plain: "bg-canvas text-ink",
        new: "bg-secondary/15 text-ink",
        repeat: "bg-elevated text-ink-muted line-through",
        hot: "bg-gold/30 text-ink",
        miss: "bg-primary/15 text-ink",
      },
    },
    defaultVariants: { tone: "plain" },
  }),
  scroll: cva("overflow-x-auto rounded-2xl border border-line bg-canvas p-2"),
  chip: cva("rounded-full border px-3 py-1 text-xs font-semibold", {
    variants: {
      tone: {
        plain: "border-line bg-canvas text-ink",
        ok: "border-secondary text-secondary",
        warn: "border-primary text-primary",
      },
    },
    defaultVariants: { tone: "plain" },
  }),
};
