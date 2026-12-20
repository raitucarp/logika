import { cva } from "class-variance-authority";

/** Looks used only by the diagonal labs (Oma Tine's kolintang lessons in Tomohon). */
export const diagonal = {
  layout: cva("grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]"),
  row: cva("flex flex-wrap items-center gap-2"),
  panel: cva("space-y-3"),
  note: cva("rounded-2xl bg-elevated p-4 text-sm leading-relaxed text-ink-soft"),
  texBox: cva("overflow-x-auto rounded-xl bg-elevated px-3 py-2 text-center text-xs sm:text-sm"),
  /** The songbook page: a dark wooden frame like the kolintang's resonator box. */
  book: cva(
    "overflow-x-auto rounded-2xl border-2 border-[#4a2f1c] bg-[#5e3b22] p-2 dark:border-[#2a1a10] dark:bg-[#3a2516]"
  ),
  grid: cva("grid min-w-max gap-1"),
  axisCaption: cva("mb-1 text-xs font-semibold tracking-wide text-[#f3e2c0]"),
  head: cva(
    "flex min-h-8 items-center justify-center rounded-md px-1 font-mono-code text-xs font-bold text-[#f3e2c0]",
    {
      variants: {
        lit: { true: "bg-gold text-slate-950", false: "bg-black/20" },
        clickable: { true: "cursor-pointer hover:bg-black/40", false: "cursor-default" },
      },
      defaultVariants: { lit: false, clickable: false },
    }
  ),
  /** One beat: a little kolintang bar, bright when struck, dark when resting. */
  beat: cva(
    "relative flex h-8 min-w-8 items-center justify-center rounded-md border-2 font-mono-code text-xs font-bold transition-all duration-200",
    {
      variants: {
        bit: {
          strike: "border-[#c99a52] bg-[#f0cf8f] text-[#4a2f1c]",
          rest: "border-[#7a5434] bg-[#3e2716] text-[#c9ab82]",
          unknown: "border-dashed border-[#c9ab82]/60 bg-transparent text-[#c9ab82]",
        },
        mark: {
          none: "",
          diagonal: "shadow-[0_0_0_3px_rgba(235,193,99,0.85)]",
          tune: "shadow-[0_0_0_3px_rgba(45,160,150,0.85)]",
          clash: "shadow-[0_0_0_3px_rgba(240,100,73,0.95)]",
        },
        clickable: { true: "cursor-pointer hover:-translate-y-0.5", false: "cursor-default" },
      },
      defaultVariants: { bit: "rest", mark: "none", clickable: false },
    }
  ),
  /** Oma Tine's row under the book. */
  tuneRow: cva("mt-2 border-t-2 border-dashed border-[#f3e2c0]/40 pt-2"),
  tuneHead: cva(
    "flex min-h-8 items-center justify-center rounded-md bg-secondary px-1 font-mono-code text-xs font-bold text-on-accent"
  ),
  steps: cva("space-y-2"),
  step: cva("rounded-xl border-[1.5px] p-3 text-sm leading-relaxed text-ink", {
    variants: {
      tone: {
        idle: "border-line bg-canvas text-ink-soft",
        beat: "border-gold surface-tint-gold/12",
        differ: "border-primary surface-tint-primary/10",
        done: "border-secondary surface-tint-secondary/12",
      },
    },
    defaultVariants: { tone: "idle" },
  }),
  /** Sets array: one cell per number, a number written where it is a member. */
  cell: cva("flex h-8 min-w-8 items-center justify-center rounded-md border font-mono-code text-xs font-bold", {
    variants: {
      tone: {
        member: "border-[#c99a52] bg-[#f0cf8f] text-[#4a2f1c]",
        gap: "border-dashed border-[#7a5434] bg-transparent text-transparent",
        value: "border-[#c99a52] bg-[#f0cf8f] text-[#4a2f1c]",
        later: "border-dashed border-[#c9ab82]/50 bg-transparent text-[#c9ab82]",
      },
      mark: {
        none: "",
        diagonal: "shadow-[0_0_0_3px_rgba(235,193,99,0.85)]",
        asked: "shadow-[0_0_0_3px_rgba(45,160,150,0.9)]",
        clash: "shadow-[0_0_0_3px_rgba(240,100,73,0.95)]",
      },
    },
    defaultVariants: { tone: "gap", mark: "none" },
  }),
  rowLabel: cva("flex min-h-8 items-center gap-2 whitespace-nowrap rounded-md px-2 text-xs font-bold text-[#f3e2c0]", {
    variants: {
      lit: { true: "bg-gold/90 text-slate-950", false: "bg-black/20" },
      clickable: { true: "cursor-pointer hover:bg-black/40", false: "cursor-default" },
    },
    defaultVariants: { lit: false, clickable: false },
  }),
  outLabel: cva(
    "flex min-h-8 items-center whitespace-nowrap rounded-md bg-secondary px-2 text-xs font-bold text-on-accent"
  ),
  verdict: cva(
    "rounded-2xl border border-secondary p-3 text-sm font-semibold leading-relaxed text-ink surface-tint-secondary/12"
  ),
};
