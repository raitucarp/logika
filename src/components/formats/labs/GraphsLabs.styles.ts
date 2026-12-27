import { cva } from "class-variance-authority";
import { DRAWN_NODE_FOCUS } from "./drawn-node-focus";

/** Looks used only by the directed-graph labs (spice-harbour network). */
export const graph = {
  views: cva("grid grid-cols-1 gap-4 xl:grid-cols-3"),
  pair: cva("grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"),
  frame: cva("space-y-2 rounded-2xl border border-line bg-canvas p-3"),
  frameTitle: cva("text-xs font-bold uppercase tracking-wider text-ink-muted"),
  graphSvg: cva("h-auto w-full select-none"),
  hint: cva("text-center text-xs leading-relaxed text-ink-muted"),
  node: cva([DRAWN_NODE_FOCUS, "transition-opacity"], {
    variants: {
      readOnly: { true: "cursor-default", false: "cursor-pointer" },
      isInVertexSet: { true: "", false: "opacity-45" },
    },
    defaultVariants: { readOnly: false, isInVertexSet: true },
  }),
  row: cva("flex flex-wrap items-center gap-2"),
  chips: cva("flex min-h-10 flex-wrap items-center gap-1.5"),
  chip: cva("inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2 py-1 text-xs transition-all", {
    variants: {
      lit: {
        true: "border-primary surface-tint-primary/12",
        false: "border-line bg-surface",
      },
    },
    defaultVariants: { lit: false },
  }),
  chipX: cva("h-3 w-3 text-ink-muted"),
  select: cva("rounded-lg border border-line bg-surface px-2 py-1 font-mono-code text-xs text-ink"),
  setBox: cva("overflow-x-auto rounded-xl bg-elevated px-3 py-2 text-xs sm:text-sm"),
  readout: cva("min-h-11 overflow-x-auto rounded-2xl px-4 py-3 text-sm", {
    variants: {
      tone: {
        idle: "bg-elevated text-ink-muted",
        member: "border border-primary surface-tint-primary/10",
        outsider: "border border-line bg-elevated",
      },
    },
    defaultVariants: { tone: "idle" },
  }),
  note: cva("rounded-2xl bg-elevated p-4 text-sm leading-relaxed text-ink-soft"),
  warn: cva("rounded-2xl border border-primary p-3 text-sm leading-relaxed text-ink surface-tint-primary/10"),
  gold: cva("rounded-2xl border border-gold p-3 text-sm leading-relaxed text-ink surface-tint-gold/12"),
  brief: cva("rounded-2xl border-2 border-dashed border-gold p-4 text-sm leading-relaxed text-ink"),
  success: cva(
    "rounded-2xl border border-secondary p-4 text-sm font-semibold leading-relaxed text-ink surface-tint-secondary/14"
  ),
  feedback: cva("text-xs font-semibold leading-relaxed text-primary"),
  harborToggle: cva("cursor-pointer rounded-xl border-[1.5px] px-3 py-1.5 text-xs font-semibold transition-all", {
    variants: {
      on: {
        true: "border-secondary text-ink surface-tint-secondary/12",
        false: "border-line bg-canvas text-ink-muted",
      },
    },
    defaultVariants: { on: false },
  }),
  legend: cva("flex flex-wrap items-center gap-3 text-xs text-ink-muted"),
  swatch: cva("inline-block h-2.5 w-5 rounded-full align-middle", {
    variants: { tone: { out: "bg-secondary", in: "bg-gold", loop: "bg-primary" } },
  }),
  lanes: cva("grid grid-cols-1 gap-2 sm:grid-cols-3"),
  laneBox: cva("space-y-1 overflow-x-auto rounded-xl border px-3 py-2 text-xs sm:text-sm", {
    variants: { tone: { out: "border-secondary", in: "border-gold", loop: "border-primary" } },
  }),
};
