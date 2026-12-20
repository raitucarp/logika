import { cva } from "class-variance-authority";

/** Looks used only by the Cantor labs (guest lists of a Betawi kampung near Setu Babakan). */
export const count = {
  layout: cva("grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]"),
  row: cva("flex flex-wrap items-center gap-2"),
  panel: cva("space-y-3"),
  note: cva("rounded-2xl bg-elevated p-4 text-sm leading-relaxed text-ink-soft"),
  texBox: cva("overflow-x-auto rounded-xl bg-elevated px-3 py-2 text-center text-xs sm:text-sm"),
  /** Mpok Romlah's sheet of guest lists: cream paper with a batik-brown edge. */
  sheet: cva(
    "overflow-x-auto rounded-2xl border-2 border-[#c9a56a] bg-[#fbf3e2] p-2 dark:border-[#6b5434] dark:bg-[#2a2216]"
  ),
  table: cva("border-separate border-spacing-1 text-xs"),
  head: cva("px-1 text-center font-mono-code text-xs font-bold text-[#7a5a32] dark:text-[#d9bf8f]"),
  corner: cva("px-1 text-left text-xs font-semibold text-[#7a5a32] dark:text-[#d9bf8f]"),
  rowHead: cva(
    "w-full cursor-pointer whitespace-nowrap rounded-lg px-2 py-1.5 text-left text-xs font-semibold transition-colors hover:bg-[#ebc163]/35",
    {
      variants: {
        active: {
          true: "bg-[#ebc163]/45 text-[#3b2414] dark:text-[#fbefd6]",
          false: "text-[#5b3a22] dark:text-[#e9dcc3]",
        },
      },
      defaultVariants: { active: false },
    }
  ),
  /** One cell of the sheet: is house y on the list of house x? The diagonal wears a gold ring. */
  cell: cva(
    "flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border-2 transition-all hover:scale-105 hover:border-[#c08a2e]",
    {
      variants: {
        on: {
          true: "border-[#2f6f6a] bg-[#2f6f6a] text-white",
          false: "border-[#d8c3a0] bg-white text-transparent dark:border-[#5a4a33] dark:bg-[#1f1a12]",
        },
        diagonal: { true: "ring-[3px] ring-[#ebc163]", false: "" },
        differ: { true: "outline-2 outline-offset-2 outline-[#f06449] outline-dashed", false: "" },
      },
      defaultVariants: { on: false, diagonal: false, differ: false },
    }
  ),
  /** A cell of the list nobody holds, filled in house by house. */
  barCell: cva("flex h-9 w-9 items-center justify-center rounded-lg border-2 font-bold transition-all duration-300", {
    variants: {
      tone: {
        blank: "border-dashed border-[#d8c3a0] text-transparent dark:border-[#5a4a33]",
        on: "border-[#f06449] bg-[#f06449] text-white",
        off: "border-[#f06449]/45 bg-white text-transparent dark:bg-[#1f1a12]",
      },
      next: { true: "ring-[3px] ring-[#ebc163]", false: "" },
    },
    defaultVariants: { tone: "blank", next: false },
  }),
  barHead: cva("whitespace-nowrap px-2 py-1.5 text-left text-xs font-bold text-[#c2412b] dark:text-[#ff9a85]"),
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
  steps: cva("max-h-64 space-y-1.5 overflow-y-auto pr-1"),
  verdict: cva("rounded-2xl border p-3 text-sm font-semibold leading-relaxed text-ink", {
    variants: {
      ok: { true: "border-secondary surface-tint-secondary/12", false: "border-primary surface-tint-primary/10" },
    },
    defaultVariants: { ok: true },
  }),
  /** The counter 2ⁿ possible lists against n houses. */
  counter: cva("grid grid-cols-3 gap-2 text-center"),
  count: cva("rounded-xl border border-line bg-canvas px-2 py-2"),
  countNumber: cva("block font-mono-code text-lg font-bold", {
    variants: { tone: { ink: "text-ink", gold: "text-gold", warn: "text-primary" } },
    defaultVariants: { tone: "ink" },
  }),
  countLabel: cva("block text-xs text-ink-muted"),
  /** Bench: the two-oval arrow diagram. */
  mapSvg: cva("h-auto w-full max-w-xl select-none"),
  /** Bang Jali's riddle: every possible list with the house keeping it. */
  lists: cva("grid grid-cols-2 gap-2 sm:grid-cols-4"),
  listCard: cva("space-y-1 rounded-xl border-2 p-2 text-xs transition-colors", {
    variants: {
      tone: {
        plain: "border-line bg-canvas",
        d: "border-gold surface-tint-gold/15",
        clash: "border-primary surface-tint-primary/12",
      },
    },
    defaultVariants: { tone: "plain" },
  }),
  listTag: cva("inline-block rounded-full px-2 py-0.5 text-xs font-bold", {
    variants: { tone: { d: "bg-gold text-slate-950", clash: "bg-primary text-on-accent" } },
    defaultVariants: { tone: "d" },
  }),
  select: cva(
    "w-full cursor-pointer rounded-lg border border-line bg-surface px-1.5 py-1 text-xs text-ink hover:border-gold"
  ),
};
