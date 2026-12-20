import { cva } from "class-variance-authority";

/** Looks used only by the composition labs ("Jalur Olah Sagu Sentani"). */
export const otherChain = {
  layout: cva("grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]"),
  row: cva("flex flex-wrap items-center gap-2"),
  panel: cva("space-y-3"),
  frame: cva("space-y-2 rounded-2xl border border-line bg-canvas p-3"),
  hint: cva("text-center text-xs leading-relaxed text-ink-muted"),
  note: cva("rounded-2xl bg-elevated p-4 text-sm leading-relaxed text-ink-soft"),
  texStack: cva("space-y-1 overflow-x-auto rounded-xl bg-elevated px-3 py-2 text-xs sm:text-sm"),
  legend: cva("flex flex-wrap gap-1.5"),
  legendChip: cva("rounded-full border border-line bg-surface px-2.5 py-0.5 text-xs text-ink-soft"),
  legendId: cva("mr-1 font-mono-code font-bold text-ink"),
  table: cva("w-full border-collapse text-center text-sm"),
  th: cva("border-b border-line px-2 py-1.5 text-xs font-semibold text-ink-muted"),
  td: cva("border-b border-line/60 px-2 py-1.5 font-mono-code font-bold text-ink"),
  traceButton: cva("cursor-pointer rounded-lg px-2.5 py-1 font-mono-code text-xs font-bold transition-all", {
    variants: { active: { true: "bg-gold text-slate-950", false: "bg-elevated text-ink" } },
    defaultVariants: { active: false },
  }),
  verdict: cva("rounded-2xl border p-3 text-sm leading-relaxed", {
    variants: {
      tone: {
        ok: "border-secondary text-ink surface-tint-secondary/12",
        bad: "border-primary text-ink surface-tint-primary/10",
        gold: "border-gold text-ink surface-tint-gold/12",
      },
    },
    defaultVariants: { tone: "ok" },
  }),
  pair: cva("grid grid-cols-1 gap-3 sm:grid-cols-2"),
  /** The 3 × 3 board of lamps: f, g, g ∘ f against injective, surjective, bijective. */
  board: cva("grid grid-cols-[minmax(0,1.2fr)_repeat(3,minmax(0,1fr))] gap-1.5 text-xs"),
  boardHead: cva(
    "flex items-center justify-center px-1 py-1 text-center text-xs font-semibold uppercase tracking-wider text-ink-muted"
  ),
  boardRow: cva("flex items-center rounded-lg px-2 py-1.5 text-sm font-semibold text-ink", {
    variants: { main: { true: "bg-gold/20", false: "bg-elevated" } },
    defaultVariants: { main: false },
  }),
  lamp: cva("flex items-center justify-center gap-1.5 rounded-lg border px-1 py-1.5 text-xs font-bold", {
    variants: {
      lit: {
        true: "border-secondary text-secondary surface-tint-secondary/12",
        false: "border-primary/60 text-primary surface-tint-primary/8",
      },
    },
    defaultVariants: { lit: false },
  }),
  bulb: cva("h-2.5 w-2.5 shrink-0 rounded-full", {
    variants: { lit: { true: "bg-gold shadow-[0_0_8px_2px_rgba(230,190,92,0.7)]", false: "bg-line-strong" } },
    defaultVariants: { lit: false },
  }),
  rule: cva("space-y-1.5 rounded-2xl border p-3 text-sm leading-relaxed", {
    variants: {
      active: { true: "border-secondary surface-tint-secondary/10", false: "border-line bg-canvas text-ink-soft" },
    },
    defaultVariants: { active: false },
  }),
  ruleHead: cva("font-display text-sm font-bold text-ink"),
  ruleProof: cva("text-xs leading-relaxed text-ink-muted"),
  numberRow: cva("flex flex-wrap items-center gap-3"),
  slider: cva("w-40 cursor-pointer accent-[var(--accent-gold)]"),
  numberValue: cva("min-w-10 rounded-lg bg-elevated px-2.5 py-1 text-center font-mono-code text-sm font-bold text-ink"),
  orderChip: cva("cursor-pointer rounded-2xl border-[1.5px] px-3.5 py-2 text-xs font-bold transition-all", {
    variants: {
      picked: { true: "border-gold bg-gold/25 text-ink", false: "border-line bg-canvas text-ink" },
    },
    defaultVariants: { picked: false },
  }),
  orderArrow: cva("text-sm font-bold text-ink-muted"),
  legs: cva("space-y-1 text-sm leading-relaxed text-ink-soft"),
  stationTables: cva("grid grid-cols-1 gap-2 sm:grid-cols-3"),
};
