import { cva } from "class-variance-authority";

/** Looks used only by the "functions as relations" labs (the batik cloth of Pekalongan). */
export const functionGraph = {
  layout: cva("grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]"),
  row: cva("flex flex-wrap items-center gap-2"),
  panel: cva("space-y-3"),
  /** The mori cloth the grid is drawn on. */
  cloth: cva("overflow-x-auto rounded-2xl border border-line bg-[#f6ecd6] p-3 dark:bg-[#2b2418]"),
  grid: cva("grid gap-1"),
  corner: cva("flex items-center justify-center text-xs font-semibold text-ink-muted"),
  axisCaption: cva("text-center text-xs font-semibold uppercase tracking-wider text-ink-muted"),
  columnHead: cva(
    "flex min-h-9 flex-col items-center justify-center rounded-lg px-1 py-1 font-mono-code text-xs font-bold transition-all",
    {
      variants: {
        tone: {
          plain: "bg-secondary text-on-accent",
          ok: "bg-secondary text-on-accent ring-2 ring-secondary/40",
          bad: "bg-primary text-on-accent ring-2 ring-primary/40",
          chosen: "bg-gold text-slate-950 ring-2 ring-gold/50",
          out: "border border-dashed border-line bg-surface text-ink-muted",
        },
        clickable: { true: "cursor-pointer", false: "" },
      },
      defaultVariants: { tone: "plain", clickable: false },
    }
  ),
  rowHead: cva(
    "flex min-h-9 items-center justify-center rounded-lg px-2 font-mono-code text-xs font-bold transition-all",
    {
      variants: {
        tone: {
          plain: "bg-[#7a4a2a] text-white",
          hit: "bg-gold text-slate-950 ring-2 ring-gold/50",
        },
      },
      defaultVariants: { tone: "plain" },
    }
  ),
  cell: cva("relative flex min-h-9 items-center justify-center rounded-md border transition-all duration-300", {
    variants: {
      column: {
        plain: "border-[#d8c49a] dark:border-[#5a4a30]",
        bad: "border-primary/50 surface-tint-primary/8",
        out: "border-dashed border-[#d8c49a] opacity-60 dark:border-[#5a4a30]",
      },
      clickable: { true: "cursor-pointer hover:border-gold", false: "cursor-default" },
    },
    defaultVariants: { column: "plain", clickable: false },
  }),
  /** The wax dot itself. */
  dot: cva("h-4 w-4 rounded-full transition-all duration-300", {
    variants: {
      state: {
        wax: "scale-100 bg-[#3b2a7a] shadow-[0_0_0_3px_rgba(59,42,122,0.18)]",
        warn: "scale-100 bg-primary shadow-[0_0_0_3px_rgba(240,100,73,0.25)]",
        ghost: "scale-90 border-2 border-dashed border-ink-muted bg-transparent",
        none: "scale-0 bg-transparent",
      },
    },
    defaultVariants: { state: "none" },
  }),
  listing: cva("max-h-40 overflow-auto rounded-2xl bg-elevated px-4 py-3 text-xs sm:text-sm"),
  note: cva("rounded-2xl bg-elevated p-4 text-sm leading-relaxed text-ink-soft"),
  checks: cva("space-y-1.5"),
  check: cva("flex items-start gap-2.5 rounded-xl border px-3 py-2 text-sm leading-relaxed", {
    variants: {
      ok: { true: "border-secondary surface-tint-secondary/10", false: "border-primary surface-tint-primary/10" },
    },
    defaultVariants: { ok: true },
  }),
  checkIcon: cva("mt-0.5 h-4 w-4 shrink-0", {
    variants: { ok: { true: "text-secondary", false: "text-primary" } },
    defaultVariants: { ok: true },
  }),
  verdict: cva("rounded-2xl border p-3 text-sm font-semibold leading-relaxed", {
    variants: {
      ok: {
        true: "border-secondary text-ink surface-tint-secondary/12",
        false: "border-primary text-ink surface-tint-primary/10",
      },
    },
    defaultVariants: { ok: true },
  }),
  pair: cva("grid grid-cols-1 gap-3 sm:grid-cols-2"),
  frame: cva("space-y-2 rounded-2xl border border-line bg-canvas p-3"),
  table: cva("w-full border-collapse text-center font-mono-code text-sm"),
  th: cva("border-b border-line px-2 py-1.5 text-xs font-semibold text-ink-muted"),
  td: cva("border-b border-line/60 px-2 py-1.5 font-bold text-ink"),
  legend: cva("flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted"),
  swatch: cva("inline-block h-3 w-3 rounded-full align-middle", {
    variants: {
      tone: {
        wax: "bg-[#3b2a7a]",
        ghost: "border-2 border-dashed border-ink-muted",
        hit: "bg-gold",
      },
    },
    defaultVariants: { tone: "wax" },
  }),
  texStack: cva("space-y-1 overflow-x-auto rounded-xl bg-elevated px-3 py-2 text-xs sm:text-sm"),
  columnList: cva("grid grid-cols-2 gap-1.5 sm:grid-cols-4"),
  columnChip: cva("flex flex-col gap-0.5 rounded-xl border px-3 py-2 text-xs leading-snug", {
    variants: {
      tone: {
        idle: "border-line bg-canvas text-ink-muted",
        one: "border-secondary text-ink surface-tint-secondary/10",
        none: "border-primary text-ink surface-tint-primary/10",
        many: "border-gold text-ink surface-tint-gold/12",
      },
    },
    defaultVariants: { tone: "idle" },
  }),
  columnTag: cva("text-xs font-bold uppercase tracking-wider"),
};
