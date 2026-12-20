import { cva } from "class-variance-authority";

/** Looks used only by the Schröder–Bernstein labs (the kora-kora of Ternate and Tidore crossing the strait). */
export const schroederBernstein = {
  layout: cva("grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]"),
  row: cva("flex flex-wrap items-center gap-2"),
  panel: cva("space-y-3"),
  note: cva("rounded-2xl bg-elevated p-4 text-sm leading-relaxed text-ink-soft"),
  texBox: cva("overflow-x-auto rounded-xl bg-elevated px-3 py-2 text-center text-xs sm:text-sm"),
  /** The strait behind the harbour strips: sea-blue water, lighter by day. */
  strait: cva("overflow-x-auto rounded-2xl border border-line bg-[#dcecee] p-2 dark:bg-[#132830]"),
  stripHead: cva("mb-1 px-1 text-xs font-bold tracking-wide", {
    variants: { side: { ternate: "text-primary", tidore: "text-secondary" } },
    defaultVariants: { side: "ternate" },
  }),
  /** A boat the learner can click (small fleets): the SVG group gets a hover glow. */
  boatHit: cva(
    "cursor-pointer [&:hover>rect]:stroke-[3] [&:hover>rect]:[filter:drop-shadow(0_0_4px_rgba(235,193,99,0.9))]"
  ),
  boatStill: cva(""),
  step: cva("rounded-xl border-[1.5px] p-3 text-sm leading-relaxed text-ink", {
    variants: {
      tone: {
        plain: "border-line bg-canvas",
        ok: "border-secondary surface-tint-secondary/12",
        warn: "border-primary surface-tint-primary/10",
        gold: "border-gold surface-tint-gold/12",
      },
    },
    defaultVariants: { tone: "plain" },
  }),
  verdict: cva("rounded-2xl border p-3 text-sm font-semibold leading-relaxed text-ink", {
    variants: {
      ok: {
        true: "border-secondary surface-tint-secondary/12",
        false: "border-primary surface-tint-primary/10",
      },
    },
    defaultVariants: { ok: true },
  }),
  why: cva("mt-1 block text-xs font-normal leading-relaxed text-ink-muted"),
  /** "Beyond the source" tag on the optional chain lab. */
  beyond: cva("rounded-full border border-dashed border-gold px-2.5 py-0.5 text-xs font-bold text-ink-soft"),
  legend: cva("flex flex-wrap items-center gap-3 text-xs text-ink-muted"),
  legendItem: cva("inline-flex items-center gap-1.5"),
  swatch: cva("inline-block h-3.5 w-3.5 rounded-full border-2", {
    variants: {
      kind: {
        startTernate: "border-primary bg-primary/70",
        startTidore: "border-secondary bg-secondary/70",
        cycle: "border-gold bg-gold/70",
        endless: "border-dashed border-ink-muted bg-transparent",
        empty: "border-dashed border-primary bg-transparent",
      },
    },
    defaultVariants: { kind: "cycle" },
  }),
  heightList: cva("grid grid-cols-2 gap-1.5 sm:grid-cols-4"),
  heightItem: cva("rounded-lg border px-2 py-1 text-center font-mono-code text-xs font-bold", {
    variants: {
      via: { f: "border-primary/50 text-ink", g: "border-secondary/60 text-ink" },
      picked: { true: "ring-2 ring-gold", false: "" },
    },
    defaultVariants: { via: "f", picked: false },
  }),
};
