import { cva } from "class-variance-authority";

/** Looks used only by the alternative-pairing labs (the Pacu Jalur canoe on the Kuantan river). */
export const pairingAlternative = {
  layout: cva("grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]"),
  row: cva("flex flex-wrap items-center gap-2"),
  panel: cva("space-y-3"),
  note: cva("rounded-2xl bg-elevated p-4 text-sm leading-relaxed text-ink-soft"),
  texBox: cva("overflow-x-auto rounded-xl bg-elevated px-3 py-2 text-xs sm:text-sm"),
  /** The long hull of the jalur behind the seats, river-green water around it. */
  river: cva("rounded-2xl bg-[#2f5d50] p-2 dark:bg-[#1d3b33]"),
  hull: cva("rounded-[2.5rem] border-2 border-[#3b2414] bg-[#7a4e2d] px-4 py-2 dark:bg-[#5a3820]"),
  hullHead: cva("mb-1 flex items-center justify-between text-xs font-semibold tracking-wide text-[#f3e2c0]"),
  seats: cva("grid grid-cols-8 gap-1 sm:grid-cols-16"),
  /** One numbered seat (thwart); its tone says what the lab says about it. */
  seat: cva(
    "flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-md border-2 font-mono-code text-xs font-bold transition-all duration-300",
    {
      variants: {
        tone: {
          empty: "border-[#a87a4f] bg-[#d9b98c] text-[#5b3a22]",
          next: "border-dashed border-gold bg-[#ecd3a3] text-[#5b3a22]",
          filled: "border-[#2f6f6a] bg-[#f6efe0] text-[#18403d]",
          current: "border-secondary bg-[#cfe6df] text-[#18403d] shadow-[0_0_0_3px_rgba(45,160,150,0.35)]",
        },
      },
      defaultVariants: { tone: "empty" },
    }
  ),
  legend: cva("flex flex-wrap items-center gap-3 text-xs text-ink-muted"),
  legendItem: cva("inline-flex items-center gap-1"),
  swatch: cva("inline-block h-4 w-5 rounded border-2 border-dashed border-gold bg-[#ecd3a3]"),
  /** The array beside the canoe: row n = clan, column m = rower. */
  array: cva("overflow-x-auto rounded-2xl border border-line bg-canvas p-2"),
  table: cva("w-full border-collapse font-mono-code text-xs"),
  th: cva("px-1.5 py-1 text-center font-bold text-ink-muted", {
    variants: { lit: { true: "text-gold", false: "" } },
    defaultVariants: { lit: false },
  }),
  cell: cva("min-w-8 border border-line px-1.5 py-1 text-center font-bold transition-colors", {
    variants: {
      tone: {
        blank: "text-transparent",
        far: "text-ink-muted",
        placed: "text-ink",
        current: "bg-secondary text-on-accent",
      },
      lit: { true: "surface-tint-gold/12", false: "" },
    },
    defaultVariants: { tone: "blank", lit: false },
  }),
  rowNote: cva("whitespace-nowrap px-1.5 text-left text-xs font-semibold text-ink-muted", {
    variants: { lit: { true: "text-gold", false: "" } },
    defaultVariants: { lit: false },
  }),
  steps: cva("space-y-2"),
  step: cva("rounded-xl border-[1.5px] p-3 text-sm leading-relaxed text-ink", {
    variants: {
      tone: {
        plain: "border-line bg-canvas",
        gold: "border-gold surface-tint-gold/12",
        result: "border-secondary surface-tint-secondary/12",
        warn: "border-primary surface-tint-primary/10",
      },
    },
    defaultVariants: { tone: "plain" },
  }),
  slider: cva("w-full cursor-pointer accent-[var(--accent-gold)]"),
  sliderRow: cva("grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3"),
  value: cva("min-w-10 rounded-lg bg-elevated px-2 py-1 text-center font-mono-code text-sm font-bold text-ink"),
  /** The halving chain: each piece of the canoe half as long as the one before. */
  chain: cva("space-y-1.5"),
  piece: cva(
    "flex h-7 items-center rounded-full border-2 px-2 font-mono-code text-xs font-bold transition-all duration-500",
    {
      variants: {
        odd: {
          true: "border-secondary bg-secondary text-on-accent",
          false: "border-[#3b2414] bg-[#8f6239] text-[#fff6e6]",
        },
      },
      defaultVariants: { odd: false },
    }
  ),
  tally: cva("flex flex-wrap items-center gap-1"),
  tallyMark: cva("inline-block h-5 w-1.5 rounded-full bg-gold"),
  stepper: cva("flex items-center gap-2"),
};
