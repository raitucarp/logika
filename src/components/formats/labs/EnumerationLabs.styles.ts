import { cva } from "class-variance-authority";

/** Looks used only by the enumeration labs (the roll call of the endless longhouse on the Kahayan). */
export const enumeration = {
  row: cva("flex flex-wrap items-center gap-2"),
  note: cva("rounded-2xl bg-elevated p-4 text-sm leading-relaxed text-ink-soft"),
  layout: cva("grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]"),
  frame: cva("space-y-2 rounded-2xl border border-line bg-canvas p-3"),
  rule: cva("overflow-x-auto rounded-2xl bg-elevated px-4 py-3 text-center"),
  /** The gallery of the longhouse: a row of bilik doors, the staircase in the middle. */
  gallery: cva("overflow-x-auto rounded-2xl border border-line bg-[#efe4cf] px-2 pb-2 pt-3 dark:bg-[#2a2118]"),
  doors: cva("flex min-w-max items-end gap-1"),
  doorColumn: cva("flex w-9 shrink-0 flex-col items-center gap-1"),
  badge: cva(
    "flex min-h-6 w-full items-center justify-center rounded-md px-0.5 text-center font-mono-code text-xs font-bold leading-tight",
    {
      variants: {
        tone: {
          called: "bg-gold text-slate-950",
          stray: "bg-primary/85 text-on-accent",
          late: "border border-dashed border-primary text-primary",
          unknown: "border border-dashed border-ink-muted text-ink-muted",
          none: "text-transparent",
        },
      },
      defaultVariants: { tone: "none" },
    }
  ),
  door: cva(
    "relative flex h-14 w-full cursor-pointer items-end justify-center rounded-t-lg border-2 pb-1 font-mono-code text-xs font-bold transition-all",
    {
      variants: {
        tone: {
          called: "border-[#8a5a2b] bg-[#946232] text-white shadow-[0_0_0_3px_rgba(235,193,99,0.45)]",
          stray: "border-primary bg-[#946232] text-white",
          missed: "border-dashed border-primary bg-[#6b4a2b]/40 text-ink",
          idle: "border-[#8a5a2b]/40 bg-[#6b4a2b]/15 text-ink-soft",
        },
        picked: { true: "ring-4 ring-secondary ring-offset-1 ring-offset-canvas", false: "" },
      },
      defaultVariants: { tone: "idle", picked: false },
    }
  ),
  stair: cva(
    "flex h-10 w-full flex-col items-center justify-end rounded-b-md bg-[repeating-linear-gradient(180deg,#8a5a2b_0_4px,transparent_4px_9px)] pb-0.5 text-xs font-semibold text-ink-muted"
  ),
  answer: cva("rounded-2xl border p-3 text-sm leading-relaxed text-ink", {
    variants: {
      tone: {
        found: "border-secondary surface-tint-secondary/12",
        bad: "border-primary surface-tint-primary/10",
        idle: "border-line bg-canvas text-ink-soft",
      },
    },
    defaultVariants: { tone: "idle" },
  }),
  checks: cva("space-y-1.5"),
  check: cva("flex items-start gap-2.5 rounded-xl border px-3 py-2 text-sm leading-relaxed", {
    variants: {
      tone: {
        ok: "border-secondary surface-tint-secondary/10",
        bad: "border-primary surface-tint-primary/10",
        info: "border-gold surface-tint-gold/10",
      },
    },
    defaultVariants: { tone: "ok" },
  }),
  checkIcon: cva("mt-0.5 h-4 w-4 shrink-0", {
    variants: { tone: { ok: "text-secondary", bad: "text-primary", info: "text-gold" } },
    defaultVariants: { tone: "ok" },
  }),
  verdict: cva("rounded-2xl border p-3 text-sm font-semibold leading-relaxed text-ink", {
    variants: {
      ok: { true: "border-secondary surface-tint-secondary/12", false: "border-primary surface-tint-primary/10" },
    },
    defaultVariants: { ok: true },
  }),
  /** Tambi Ruhui's roll: one cell per position of f or g. */
  table: cva("overflow-x-auto rounded-2xl border border-line bg-canvas p-3"),
  tableRow: cva("flex min-w-max items-center gap-1"),
  rowHead: cva("w-20 shrink-0 pr-2 text-right text-xs font-semibold text-ink-muted"),
  cell: cva(
    "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border font-mono-code text-xs font-bold transition-all duration-300",
    {
      variants: {
        tone: {
          pending: "border-line bg-elevated text-ink-muted",
          fresh: "border-secondary bg-secondary text-on-accent",
          struck: "border-primary/50 text-primary line-through decoration-2",
          current: "border-gold bg-gold text-slate-950 scale-110",
          index: "border-transparent text-ink-muted",
          empty: "border-dashed border-line text-transparent",
        },
      },
      defaultVariants: { tone: "pending" },
    }
  ),
  stepNote: cva("min-h-12 rounded-2xl bg-elevated p-3 text-sm leading-relaxed text-ink"),
  pathList: cva("flex flex-wrap gap-1.5 rounded-2xl bg-elevated p-3"),
  pathChip: cva("rounded-lg border px-2 py-1 font-mono-code text-xs", {
    variants: { tone: { door: "border-gold text-ink", gap: "border-dashed border-primary text-primary" } },
    defaultVariants: { tone: "door" },
  }),
};
