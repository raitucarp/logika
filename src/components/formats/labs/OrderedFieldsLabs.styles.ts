import { cva } from "class-variance-authority";

/** Looks used only by the ordered-field labs (Indah's inspection of the sandeq on the beach of Majene). */
export const field = {
  layout: cva("grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]"),
  row: cva("flex flex-wrap items-center gap-2"),
  panel: cva("space-y-3"),
  note: cva("rounded-2xl bg-elevated p-4 text-sm leading-relaxed text-ink-soft"),
  label: cva("block text-xs font-bold uppercase tracking-wider text-ink-muted"),
  /** A small "extra" badge on the clock systems, which go beyond the source. */
  extra: cva(
    "ml-1.5 rounded-full border border-gold bg-gold/20 px-1.5 py-px text-xs font-bold uppercase tracking-wide text-ink"
  ),
  /** One group of law buttons (ring, order, field) with its heading. */
  group: cva("space-y-1.5"),
  lawButton: cva(
    "rounded-xl border-[1.5px] px-2.5 py-1.5 text-left text-xs font-semibold transition-all hover:border-primary",
    {
      variants: {
        active: { true: "border-primary bg-primary text-on-accent", false: "border-line bg-canvas text-ink" },
      },
      defaultVariants: { active: false },
    }
  ),
  /** The window of members on the board: a strip of chips. */
  window: cva(
    "flex flex-wrap gap-1.5 rounded-2xl border-2 border-[#d9c49a] bg-[#fbf4e4] p-3 dark:border-[#5a4a30] dark:bg-[#231d14]"
  ),
  chip: cva("rounded-full border px-2.5 py-0.5 font-mono-code text-xs font-bold", {
    variants: {
      tone: {
        plain: "border-line bg-canvas text-ink",
        gold: "border-gold bg-gold/25 text-ink",
        ok: "border-secondary bg-secondary/15 text-ink",
        bad: "border-primary bg-primary/15 text-ink",
      },
    },
    defaultVariants: { tone: "plain" },
  }),
  verdict: cva("rounded-2xl border-[1.5px] p-4 text-sm leading-relaxed text-ink", {
    variants: {
      tone: {
        ok: "border-secondary surface-tint-secondary/12",
        wait: "border-gold surface-tint-gold/12",
        bad: "border-primary surface-tint-primary/10",
      },
    },
    defaultVariants: { tone: "wait" },
  }),
  verdictHead: cva("mb-1.5 flex items-center gap-2 font-display text-base font-bold"),
  line: cva("block leading-relaxed"),
  proof: cva("rounded-xl border border-dashed border-line bg-canvas p-3 text-sm leading-relaxed text-ink-soft"),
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
  /** A proof as a table of lines: the step in letters, then the same step in numbers. */
  proofRow: cva(
    "grid grid-cols-1 gap-1 rounded-xl border border-line bg-canvas p-2.5 text-sm sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:gap-3"
  ),
  proofNumber: cva("font-semibold text-ink"),
  proofSymbol: cva("text-ink-soft"),
  /** A stepper for one natural number of a representative. */
  stepper: cva("inline-flex items-center gap-1 rounded-full border border-line bg-canvas px-1 py-0.5"),
  stepButton: cva(
    "h-7 w-7 cursor-pointer rounded-full text-sm font-bold text-ink transition-all hover:bg-elevated disabled:cursor-default disabled:opacity-35"
  ),
  stepValue: cva("min-w-[1.5rem] text-center font-mono-code text-sm font-bold text-ink"),
  slipBox: cva("space-y-1.5 rounded-2xl border border-line bg-canvas p-3"),
  ladder: cva("space-y-1 rounded-xl bg-elevated p-3 text-xs leading-relaxed text-ink-soft"),
  legend: cva("flex flex-wrap items-center gap-3 text-xs text-ink-muted"),
  legendItem: cva("inline-flex items-center gap-1.5"),
  dot: cva("inline-block h-3.5 w-3.5 rounded-sm border", {
    variants: {
      kind: {
        ok: "border-[#256f3f] bg-[#2f8a4e]",
        wait: "border-[#b07a10] bg-[#e5a823]",
        bad: "border-[#8f2a1c] bg-[#c8392b]",
      },
    },
    defaultVariants: { kind: "ok" },
  }),
};
