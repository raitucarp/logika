import { cva } from "class-variance-authority";

/** Looks used only by the zig-zag labs (the salt pans of Kalianget). */
export const zig = {
  layout: cva("grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]"),
  row: cva("flex flex-wrap items-center gap-2"),
  panel: cva("space-y-3"),
  note: cva("rounded-2xl bg-elevated p-4 text-sm leading-relaxed text-ink-soft"),
  /** The field of pans, seen from the dike: brown earth with brine in every pan. */
  field: cva("overflow-x-auto rounded-2xl border border-line bg-[#e9dcc6] p-2 dark:bg-[#2a241d]"),
  /** Never narrower than 290 px, so its numbers stay at least 12 px on a phone (the field scrolls sideways instead). */
  svg: cva("mx-auto block h-auto w-full min-w-[290px] max-w-[560px] select-none"),
  slider: cva("w-full cursor-pointer accent-[var(--accent-gold)]"),
  readout: cva("space-y-2 rounded-2xl border border-line bg-canvas p-3 text-sm leading-relaxed text-ink"),
  verdict: cva("rounded-2xl border p-3 text-sm font-semibold leading-relaxed text-ink", {
    variants: {
      tone: {
        good: "border-secondary surface-tint-secondary/12",
        wait: "border-gold surface-tint-gold/12",
        never: "border-primary surface-tint-primary/10",
      },
    },
    defaultVariants: { tone: "good" },
  }),
  /** A − value + stepper. */
  stepper: cva("inline-flex items-center gap-1 rounded-full bg-elevated p-1"),
  stepButton: cva(
    "flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-surface text-sm font-bold text-ink transition-all hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
  ),
  stepValue: cva("min-w-10 text-center font-mono-code text-sm font-bold text-ink"),
  legs: cva("flex flex-wrap gap-1.5"),
  leg: cva("rounded-lg border px-2 py-1 font-mono-code text-xs", {
    variants: {
      tone: {
        whole: "border-line bg-canvas text-ink-soft",
        own: "border-gold bg-canvas font-bold text-ink",
      },
    },
    defaultVariants: { tone: "whole" },
  }),
  formula: cva("overflow-x-auto rounded-2xl bg-elevated px-4 py-3 text-center text-sm sm:text-base"),
  /** The source's array of tally numbers. */
  array: cva("grid w-fit gap-1"),
  arrayHead: cva("flex h-8 min-w-8 items-center justify-center font-mono-code text-xs font-bold text-ink-muted"),
  arrayCell: cva(
    "flex h-8 min-w-8 items-center justify-center rounded-md border font-mono-code text-xs transition-all",
    {
      variants: {
        tone: {
          plain: "border-line bg-canvas text-ink",
          hit: "border-gold bg-gold/25 font-bold text-ink",
          empty: "border-dashed border-line bg-transparent text-ink-muted",
        },
      },
      defaultVariants: { tone: "plain" },
    }
  ),
  list: cva("flex flex-wrap gap-1"),
  listItem: cva("rounded-md px-1.5 py-0.5 font-mono-code text-xs", {
    variants: { hit: { true: "bg-gold/30 font-bold text-ink", false: "bg-elevated text-ink-soft" } },
    defaultVariants: { hit: false },
  }),
  pickGrid: cva("grid grid-cols-1 gap-3 sm:grid-cols-3"),
  pickCell: cva("flex flex-col gap-1.5"),
};
