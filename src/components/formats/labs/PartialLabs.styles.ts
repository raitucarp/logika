import { cva } from "class-variance-authority";

/** Looks used only by the partial-function labs (the keeper's code book of the Lengkuas lighthouse). */
export const partialFunction = {
  layout: cva("grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]"),
  row: cva("flex flex-wrap items-center gap-2"),
  panel: cva("space-y-3"),
  note: cva("rounded-2xl bg-elevated p-4 text-sm leading-relaxed text-ink-soft"),
  /** The whitewashed wall of the lamp room, gridded in chalk. */
  wall: cva("overflow-x-auto rounded-2xl border border-line bg-[#efeae0] p-3 dark:bg-[#1d2630]"),
  grid: cva("grid gap-1"),
  corner: cva("flex items-center justify-center text-xs font-semibold text-ink-muted"),
  axisCaption: cva("text-center text-xs font-semibold uppercase tracking-wider text-ink-muted"),
  /** A column head: the lantern glass of a signal; its ring tells defined / undefined / clash. */
  columnHead: cva(
    "flex min-h-9 items-center justify-center rounded-lg border-2 px-1 font-mono-code text-xs font-bold text-slate-950 transition-all",
    {
      variants: {
        tone: {
          defined: "border-gold shadow-[0_0_0_3px_rgba(235,193,99,0.35)]",
          undefined: "border-dashed border-ink-muted opacity-70",
          clash: "border-primary shadow-[0_0_0_3px_rgba(240,100,73,0.35)]",
        },
      },
      defaultVariants: { tone: "defined" },
    }
  ),
  rowHead: cva(
    "flex min-h-9 items-center justify-center rounded-lg bg-[#2f3b4a] px-2 font-mono-code text-xs font-bold text-white"
  ),
  cell: cva("flex min-h-9 w-full items-center justify-center rounded-md border transition-all duration-300", {
    variants: {
      column: {
        plain: "border-[#cfc6b4] dark:border-[#3a4652]",
        dark: "border-dashed border-[#cfc6b4] bg-black/5 dark:border-[#3a4652] dark:bg-black/20",
        clash: "border-primary/60 surface-tint-primary/8",
      },
      clickable: { true: "cursor-pointer hover:border-gold", false: "cursor-default" },
    },
    defaultVariants: { column: "plain", clickable: false },
  }),
  /** The chalk dot of a pair ⟨x, y⟩. */
  dot: cva("h-4 w-4 rounded-full transition-all duration-300", {
    variants: {
      state: {
        on: "scale-100 bg-[#1f5c6e] shadow-[0_0_0_3px_rgba(31,92,110,0.2)] dark:bg-[#7fd3e0]",
        clash: "scale-100 bg-primary shadow-[0_0_0_3px_rgba(240,100,73,0.25)]",
        off: "scale-0 bg-transparent",
      },
    },
    defaultVariants: { state: "off" },
  }),
  status: cva("flex items-center justify-center font-mono-code text-base font-bold", {
    variants: { tone: { defined: "text-secondary", undefined: "text-ink-muted", clash: "text-primary" } },
    defaultVariants: { tone: "defined" },
  }),
  listing: cva("space-y-1 overflow-x-auto rounded-2xl bg-elevated px-4 py-3 text-xs sm:text-sm"),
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
  verdict: cva("rounded-2xl border p-3 text-sm font-semibold leading-relaxed text-ink", {
    variants: {
      tone: {
        total: "border-secondary surface-tint-secondary/12",
        partial: "border-gold surface-tint-gold/12",
        broken: "border-primary surface-tint-primary/10",
      },
    },
    defaultVariants: { tone: "partial" },
  }),
  frame: cva("space-y-2 rounded-2xl border border-line bg-canvas p-3"),
  pair: cva("grid grid-cols-1 gap-3 sm:grid-cols-2"),
  slider: cva("w-full cursor-pointer accent-[var(--accent-gold)]"),
  chipList: cva("grid grid-cols-1 gap-1.5 sm:grid-cols-2"),
  chip: cva("rounded-xl border px-3 py-2 text-xs leading-snug sm:text-sm", {
    variants: {
      tone: {
        idle: "border-line bg-canvas text-ink-muted",
        answered: "border-secondary text-ink surface-tint-secondary/10",
        dark: "border-ink-muted text-ink surface-tint-primary/5",
        flicker: "border-primary text-ink surface-tint-primary/10",
      },
    },
    defaultVariants: { tone: "idle" },
  }),
  swatch: cva("mr-1.5 inline-block h-3 w-3 shrink-0 rounded-full align-middle ring-1 ring-black/25"),
};
