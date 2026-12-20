import { cva } from "class-variance-authority";

/** Looks used only by the labs of "renungan-aritmetisasi" (the coffee stall on the Musi and its two raft builders). */
export const arithmetization = {
  layout: cva("grid grid-cols-1 gap-5 lg:grid-cols-2"),
  row: cva("flex flex-wrap items-center gap-2"),
  panel: cva("min-w-0 space-y-3"),
  note: cva("rounded-2xl bg-elevated p-4 text-sm leading-relaxed text-ink-soft"),
  /** A formula box: long nested braces scroll sideways inside it instead of spilling off a phone. */
  texBox: cva("max-w-full overflow-x-auto rounded-xl bg-elevated px-3 py-2 text-sm", {
    variants: { align: { center: "text-center", left: "text-left" } },
    defaultVariants: { align: "left" },
  }),
  /** One layer of the unwrapped number: a card whose left stripe darkens the deeper it lies. */
  layer: cva("min-w-0 space-y-2 rounded-2xl border border-line border-l-4 bg-canvas p-3", {
    variants: {
      tone: {
        num: "border-l-primary",
        pair: "border-l-secondary",
        set: "border-l-gold",
        nat: "border-l-ink",
      },
    },
    defaultVariants: { tone: "num" },
  }),
  layerHead: cva("flex flex-wrap items-center justify-between gap-2 text-xs font-bold tracking-wide text-ink-muted"),
  kind: cva("text-sm font-semibold leading-relaxed text-ink"),
  /** A member of a layer the learner can open; hover rings it in gold, the opened one is filled. */
  chip: cva(
    "cursor-pointer rounded-xl border-[1.5px] px-3 py-1.5 text-sm transition-all hover:border-gold hover:shadow-sm",
    {
      variants: {
        active: { true: "border-primary surface-tint-primary/14 font-bold", false: "border-line bg-surface" },
      },
      defaultVariants: { active: false },
    }
  ),
  depth: cva("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold", {
    variants: {
      tone: { plain: "bg-elevated text-ink", gold: "bg-gold/80 text-slate-950", teal: "bg-secondary text-on-accent" },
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
  side: cva("min-w-0 space-y-2 rounded-2xl border-[1.5px] p-3", {
    variants: { who: { ulu: "border-primary/50 bg-canvas", ilir: "border-secondary/50 bg-canvas" } },
    defaultVariants: { who: "ulu" },
  }),
  sideTitle: cva("text-sm font-bold", {
    variants: { who: { ulu: "text-primary", ilir: "text-secondary" } },
    defaultVariants: { who: "ulu" },
  }),
  stepHead: cva("block text-xs font-bold tracking-wide text-ink-muted"),
  condRow: cva(
    "grid grid-cols-1 gap-1 rounded-xl border border-line bg-canvas p-3 sm:grid-cols-[9rem_minmax(0,1fr)] sm:items-center"
  ),
  claim: cva("flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-canvas px-3 py-2"),
  claimTag: cva("rounded-full px-2.5 py-0.5 text-xs font-bold", {
    variants: { holds: { true: "bg-secondary text-on-accent", false: "bg-primary text-on-accent" } },
    defaultVariants: { holds: true },
  }),
  why: cva("basis-full text-xs leading-relaxed text-ink-muted"),
  legend: cva("flex flex-wrap items-center gap-3 text-xs text-ink-muted"),
  legendItem: cva("inline-flex items-center gap-1.5"),
  swatch: cva("inline-block h-3.5 w-3.5 rounded-sm border-2", {
    variants: {
      kind: {
        crate: "border-[#8a5a2b] bg-[#c98b4a]/80",
        float: "border-[#c77a10] bg-[#f2b134]/80",
        line: "h-1 w-5 rounded-full border-0 bg-[#e0a92e]",
      },
    },
    defaultVariants: { kind: "crate" },
  }),
};
