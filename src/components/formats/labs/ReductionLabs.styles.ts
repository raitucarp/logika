import { cva } from "class-variance-authority";

/** Looks used only by the reduction labs (the carbide cannons on the Kapuas, the night before Lebaran). */
export const red = {
  layout: cva("grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]"),
  row: cva("flex flex-wrap items-center gap-2"),
  panel: cva("space-y-3"),
  note: cva("rounded-2xl bg-elevated p-4 text-sm leading-relaxed text-ink-soft"),
  texBox: cva("overflow-x-auto rounded-xl bg-elevated px-3 py-2 text-center text-xs sm:text-sm"),
  /** The riverbank at night behind the row of log cannons. */
  bank: cva("overflow-x-auto rounded-2xl border-2 border-[#1d2a44] bg-[#0f1a30] px-2 pb-2 pt-3"),
  cannons: cva("flex min-w-max items-end gap-1"),
  cannonColumn: cva("flex w-9 shrink-0 cursor-pointer flex-col items-center gap-1"),
  /** The smoke-and-light puff above a cannon. */
  puff: cva("flex h-7 w-7 items-center justify-center rounded-full transition-all duration-300", {
    variants: {
      on: {
        true: "scale-100 bg-[radial-gradient(circle,#fff3c4_0%,#f6b73c_45%,rgba(230,230,230,0.35)_75%,transparent_100%)] opacity-100",
        false: "scale-50 opacity-0",
      },
    },
    defaultVariants: { on: false },
  }),
  /** The log body of a cannon; its tone says whether it fires. */
  log: cva("h-12 w-6 rounded-t-full border-2 transition-all duration-300", {
    variants: {
      tone: {
        fire: "border-[#f6b73c] bg-[#7a4a22] shadow-[0_0_10px_2px_rgba(246,183,60,0.55)]",
        silent: "border-[#4a3a2a] bg-[#3a2a1c]",
      },
      picked: { true: "ring-2 ring-secondary ring-offset-1 ring-offset-[#0f1a30]", false: "" },
    },
    defaultVariants: { tone: "silent", picked: false },
  }),
  number: cva("font-mono-code text-xs font-bold", {
    variants: { on: { true: "text-[#ffd77a]", false: "text-[#8fa0bf]" } },
    defaultVariants: { on: false },
  }),
  bit: cva("flex h-6 w-7 items-center justify-center rounded-md font-mono-code text-xs font-bold", {
    variants: {
      tone: {
        one: "bg-gold text-slate-950",
        zero: "bg-white/10 text-[#c9d3e6]",
        diag: "bg-secondary text-on-accent",
        flip: "bg-primary text-on-accent",
        blank: "border border-dashed border-white/20 text-transparent",
        head: "text-[#8fa0bf]",
      },
    },
    defaultVariants: { tone: "zero" },
  }),
  patternStrip: cva(
    "overflow-x-auto rounded-xl bg-[#0f1a30] px-3 py-2 font-mono-code text-sm font-bold tracking-wider text-[#ffd77a]"
  ),
  step: cva("rounded-xl border-[1.5px] p-3 text-sm leading-relaxed text-ink", {
    variants: {
      tone: {
        plain: "border-line bg-canvas",
        fire: "border-gold surface-tint-gold/12",
        ok: "border-secondary surface-tint-secondary/12",
        warn: "border-primary surface-tint-primary/10",
      },
    },
    defaultVariants: { tone: "plain" },
  }),
  tag: cva("rounded-full px-2.5 py-0.5 text-xs font-bold", {
    variants: { finite: { true: "bg-elevated text-ink-muted", false: "bg-gold/25 text-ink" } },
    defaultVariants: { finite: false },
  }),
  /** Direction bench: the tray of unplaced slips and the two bins. */
  bins: cva("grid grid-cols-1 gap-3 md:grid-cols-2"),
  bin: cva("min-h-28 space-y-2 rounded-2xl border-2 border-dashed p-3 transition-colors", {
    variants: {
      tone: {
        proves: "border-secondary/60 surface-tint-secondary/6",
        nothing: "border-primary/50 surface-tint-primary/6",
      },
      hot: { true: "bg-elevated", false: "" },
    },
    defaultVariants: { tone: "proves", hot: false },
  }),
  tray: cva("flex flex-wrap gap-2 rounded-2xl border border-line bg-canvas p-3"),
  slip: cva(
    "cursor-grab rounded-xl border-[1.5px] px-3 py-2 text-left text-xs font-semibold text-ink transition-all hover:-translate-y-0.5",
    {
      variants: {
        tone: {
          idle: "border-line bg-surface",
          chosen: "border-gold bg-surface shadow-[0_0_0_3px_rgba(235,193,99,0.4)]",
          right: "border-secondary surface-tint-secondary/12",
          wrong: "border-primary surface-tint-primary/10",
        },
        ring: { true: "ring-2 ring-gold", false: "" },
      },
      defaultVariants: { tone: "idle", ring: false },
    }
  ),
  slipTag: cva("mt-0.5 block text-xs font-normal text-ink-muted"),
  mark: cva("h-3.5 w-3.5 shrink-0", {
    variants: { right: { true: "text-secondary", false: "text-primary" } },
    defaultVariants: { right: true },
  }),
  more: cva("self-center px-1 font-mono-code text-sm font-bold text-[#8fa0bf]"),
  arrow: cva("flex flex-wrap items-center justify-center gap-2 rounded-xl bg-elevated px-3 py-2 text-sm"),
  fact: cva("rounded-lg border border-line bg-canvas px-2.5 py-1 text-xs text-ink-soft"),
  verdict: cva("rounded-2xl border p-3 text-sm font-semibold leading-relaxed text-ink", {
    variants: {
      ok: {
        true: "border-secondary surface-tint-secondary/12",
        false: "border-primary surface-tint-primary/10",
      },
    },
    defaultVariants: { ok: true },
  }),
  ledger: cva("space-y-1 overflow-x-auto rounded-2xl border border-line bg-[#0f1a30] p-3"),
  ledgerRow: cva("flex min-w-max items-center gap-1"),
  ledgerHead: cva("flex w-40 shrink-0 items-center gap-1.5 pr-2 text-xs font-semibold text-[#c9d3e6]"),
  select: cva("w-full rounded-lg border border-white/20 bg-[#1d2a44] px-1.5 py-1 text-xs text-[#f3ead8]"),
};
