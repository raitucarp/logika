import { cva } from "class-variance-authority";
import { DRAWN_NODE_FOCUS } from "./drawn-node-focus";

/** Looks used only by the equivalence-relation labs ("Kampung Sekerabat"). */
export const equivalence = {
  layout: cva("grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"),
  graphFrame: cva("space-y-2 rounded-2xl border border-line bg-canvas p-3"),
  graphSvg: cva("h-auto w-full select-none"),
  graphHint: cva("text-center text-xs leading-relaxed text-ink-muted"),
  node: cva(DRAWN_NODE_FOCUS, {
    variants: { readOnly: { true: "cursor-default", false: "cursor-pointer" } },
    defaultVariants: { readOnly: false },
  }),
  row: cva("flex flex-wrap items-center", {
    variants: { tight: { true: "gap-1.5", false: "gap-2" } },
    defaultVariants: { tight: false },
  }),
  panel: cva("space-y-3"),
  relationBox: cva("overflow-x-auto rounded-xl bg-elevated px-3 py-2 text-xs sm:text-sm"),
  checkItem: cva("space-y-1 rounded-xl border px-3 py-2 text-sm leading-relaxed", {
    variants: {
      ok: { true: "border-secondary surface-tint-secondary/10", false: "border-primary surface-tint-primary/8" },
    },
    defaultVariants: { ok: false },
  }),
  checkHead: cva("flex items-center justify-between gap-3"),
  checkName: cva("flex items-center gap-2 font-bold text-ink"),
  checkMark: cva("h-4 w-4 shrink-0", {
    variants: { ok: { true: "text-secondary", false: "text-primary" } },
    defaultVariants: { ok: false },
  }),
  checkNote: cva("text-xs text-ink-soft"),
  tag: cva("rounded-full px-2.5 py-0.5 text-xs font-bold text-on-accent", {
    variants: { ok: { true: "bg-secondary", false: "bg-primary" } },
    defaultVariants: { ok: false },
  }),
  classGrid: cva("flex flex-wrap gap-2"),
  classChip: cva("rounded-xl border-[1.5px] px-3 py-1.5 text-xs sm:text-sm transition-all", {
    variants: {
      dimension: { true: "opacity-35", false: "opacity-100" },
      pickable: { true: "cursor-pointer", false: "cursor-default" },
    },
    defaultVariants: { dimension: false, pickable: false },
  }),
  slider: cva("w-full cursor-pointer accent-[var(--accent-primary)]"),
  sliderRow: cva("grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3"),
  modulusValue: cva("font-mono-code text-lg font-bold text-primary"),
  binGrid: cva("grid gap-2"),
  bin: cva("flex min-h-[7rem] flex-col gap-1.5 rounded-2xl border-[1.5px] p-2"),
  binHead: cva("text-center text-xs font-bold uppercase tracking-wider"),
  binName: cva("text-center text-xs font-semibold text-ink-muted"),
  binBody: cva("flex flex-wrap justify-center gap-1"),
  number: cva("h-8 w-8 rounded-full border text-xs font-bold font-mono-code transition-all", {
    variants: {
      picked: { true: "scale-110 border-gold bg-gold text-slate-950", false: "border-line bg-surface text-ink" },
      lit: { true: "ring-2 ring-gold ring-offset-1 ring-offset-canvas", false: "" },
    },
    defaultVariants: { picked: false, lit: false },
  }),
  verdict: cva("space-y-2 rounded-2xl border p-4 text-sm leading-relaxed", {
    variants: {
      tone: {
        idle: "border-line bg-elevated text-ink-soft",
        same: "border-secondary surface-tint-secondary/10 text-ink",
        different: "border-primary surface-tint-primary/10 text-ink",
      },
    },
    defaultVariants: { tone: "idle" },
  }),
  success: cva(
    "rounded-2xl border border-secondary p-4 text-sm font-semibold leading-relaxed text-ink surface-tint-secondary/14"
  ),
  note: cva("rounded-2xl bg-elevated p-4 text-sm leading-relaxed text-ink-soft"),
  warn: cva("rounded-2xl border border-primary p-4 text-sm leading-relaxed text-ink surface-tint-primary/10"),
};
