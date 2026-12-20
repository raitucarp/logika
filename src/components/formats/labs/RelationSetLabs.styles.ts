import { cva } from "class-variance-authority";

/** Looks used only by the "relation as a set" labs (woven-mat grids). */
export const relationSet = {
  controls: cva("flex flex-wrap items-center gap-x-6 gap-y-3"),
  controlGroup: cva("flex flex-wrap items-center gap-2"),
  layout: cva("grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"),
  grid: cva("grid gap-1 overflow-x-auto pb-1"),
  corner: cva("flex items-end justify-center pb-1 text-xs font-semibold uppercase tracking-wider text-ink-muted"),
  /** Row and column heads share one colour: both axes are the same set A. */
  head: cva(
    "flex items-center justify-center rounded-lg bg-secondary px-1.5 py-1 font-mono-code text-xs font-bold text-on-accent"
  ),
  cell: cva(
    "relative flex cursor-pointer items-center justify-center rounded-lg border font-mono-code transition-all duration-300",
    {
      variants: {
        on: {
          true: "border-primary bg-primary text-on-accent shadow-sm",
          false: "border-line bg-surface text-ink-muted",
        },
        diagonal: { true: "ring-1 ring-inset ring-gold/80", false: "" },
        focus: { true: "z-10 scale-[1.06] border-gold shadow-md", false: "" },
        density: {
          roomy: "min-h-11 px-1 text-xs sm:text-xs",
          dense: "aspect-square min-h-6 text-[9px]",
        },
      },
      defaultVariants: { on: false, diagonal: false, focus: false, density: "roomy" },
    }
  ),
  dot: cva("h-1.5 w-1.5 rounded-full", {
    variants: { on: { true: "bg-white", false: "bg-line-strong" } },
    defaultVariants: { on: false },
  }),
  panel: cva("space-y-3"),
  readout: cva("min-h-12 overflow-x-auto rounded-2xl bg-elevated px-4 py-3 text-sm", {
    variants: {
      tone: {
        idle: "text-ink-muted",
        member: "border border-primary surface-tint-primary/10",
        outsider: "border border-line",
      },
    },
    defaultVariants: { tone: "idle" },
  }),
  listing: cva("max-h-40 overflow-auto rounded-2xl bg-elevated px-4 py-3 text-xs sm:text-sm"),
  formula: cva("overflow-x-auto rounded-xl bg-elevated px-4 py-3 text-center text-sm"),
  count: cva("flex flex-col justify-center gap-1 rounded-2xl bg-elevated px-4 py-3 text-sm font-semibold"),
  note: cva("rounded-2xl bg-elevated p-4 text-sm leading-relaxed text-ink-soft"),
  match: cva("rounded-2xl border border-gold p-3 text-sm font-semibold leading-relaxed text-ink surface-tint-gold/12"),
  groupLine: cva("overflow-x-auto py-0.5"),
  progress: cva("h-2 overflow-hidden rounded-full bg-elevated"),
  progressFill: cva("h-full rounded-full bg-secondary transition-all duration-500"),
  feedback: cva("text-xs font-semibold leading-relaxed", {
    variants: { ok: { true: "text-secondary", false: "text-primary" } },
    defaultVariants: { ok: true },
  }),
};
