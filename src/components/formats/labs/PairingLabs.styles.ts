import { cva } from "class-variance-authority";

/** Looks used only by the pairing-function labs (Engkong Liong's drawer cabinet in Gang Pinggir). */
export const pairing = {
  layout: cva("grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]"),
  row: cva("flex flex-wrap items-center gap-2"),
  panel: cva("space-y-3"),
  note: cva("rounded-2xl bg-elevated p-4 text-sm leading-relaxed text-ink-soft"),
  texBox: cva("overflow-x-auto rounded-xl bg-elevated px-3 py-2 text-xs sm:text-sm"),
  /** The old teak cabinet front behind the drawers. */
  cabinet: cva(
    "overflow-x-auto rounded-2xl border-2 border-[#5b3a22] bg-[#7a4e2d] p-2 dark:border-[#3a2516] dark:bg-[#4a2f1c]"
  ),
  grid: cva("grid gap-1"),
  axisCaption: cva("mb-1 text-xs font-semibold tracking-wide text-[#f3e2c0]"),
  head: cva("flex min-h-8 items-center justify-center rounded-md font-mono-code text-xs font-bold text-[#f3e2c0]", {
    variants: { lit: { true: "bg-gold text-slate-950", false: "bg-black/20" } },
    defaultVariants: { lit: false },
  }),
  /** One drawer front; its tone says what the lab currently says about it. */
  drawer: cva(
    "relative flex min-h-10 min-w-10 flex-col items-center justify-center rounded-md border-2 px-1 font-mono-code text-xs font-bold transition-all duration-300",
    {
      variants: {
        tone: {
          idle: "border-[#a87a4f] bg-[#d9b98c] text-[#5b3a22]",
          aisle: "border-[#a87a4f] bg-[#ecd3a3] text-[#5b3a22]",
          counted: "border-[#2f6f6a] bg-[#cfe6df] text-[#18403d]",
          current: "border-secondary bg-secondary text-on-accent shadow-[0_0_0_3px_rgba(45,160,150,0.35)]",
          target: "border-gold bg-[#f6dd96] text-slate-950 shadow-[0_0_0_3px_rgba(235,193,99,0.45)]",
          head: "border-gold bg-[#ecd3a3] text-slate-950",
          clash: "border-primary bg-[#f6c9bd] text-[#7a2412]",
          focus: "border-gold bg-gold text-slate-950 shadow-[0_0_0_3px_rgba(235,193,99,0.45)]",
        },
        clickable: { true: "cursor-pointer hover:-translate-y-0.5", false: "cursor-default" },
      },
      defaultVariants: { tone: "idle", clickable: false },
    }
  ),
  /** The little brass pull under the number. */
  pull: cva("mt-0.5 h-1 w-3 rounded-full bg-[#8a6420] opacity-70"),
  steps: cva("space-y-2"),
  step: cva("rounded-xl border-[1.5px] p-3 text-sm leading-relaxed text-ink", {
    variants: {
      tone: {
        aisle: "border-line bg-canvas",
        triangle: "border-gold surface-tint-gold/12",
        result: "border-secondary surface-tint-secondary/12",
        warn: "border-primary surface-tint-primary/10",
      },
    },
    defaultVariants: { tone: "aisle" },
  }),
  ladder: cva("flex flex-wrap gap-1.5"),
  rung: cva("rounded-lg border px-2.5 py-1 font-mono-code text-xs font-bold", {
    variants: {
      tone: {
        below: "border-line bg-surface text-ink",
        chosen: "border-gold bg-gold text-slate-950",
        above: "border-dashed border-line bg-canvas text-ink-muted",
      },
    },
    defaultVariants: { tone: "below" },
  }),
  slider: cva("w-full cursor-pointer accent-[var(--accent-gold)]"),
  sliderRow: cva("grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3"),
  value: cva("min-w-10 rounded-lg bg-elevated px-2 py-1 text-center font-mono-code text-sm font-bold text-ink"),
  verdict: cva("rounded-2xl border p-3 text-sm font-semibold leading-relaxed text-ink", {
    variants: {
      ok: {
        true: "border-secondary surface-tint-secondary/12",
        false: "border-primary surface-tint-primary/10",
      },
    },
    defaultVariants: { ok: true },
  }),
  clashList: cva("space-y-1 rounded-2xl border border-line bg-canvas p-3 text-sm leading-relaxed text-ink"),
  ruleNote: cva("space-y-2 rounded-2xl bg-elevated p-4 text-sm leading-relaxed text-ink-soft"),
};
