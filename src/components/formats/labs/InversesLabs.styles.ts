import { cva } from "class-variance-authority";
import { DRAWN_NODE_FOCUS } from "./drawn-node-focus";

/** Looks used only by the inverses labs ("Kamus Bolak-Balik Lontara"); layout looks come from `prop` and `lab`. */
export const inverse = {
  diagramSvg: cva("h-auto w-full select-none"),
  node: cva(DRAWN_NODE_FOCUS, {
    variants: { readOnly: { true: "cursor-default", false: "cursor-pointer" } },
    defaultVariants: { readOnly: false },
  }),
  legend: cva("flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-ink-muted"),
  legendItem: cva("inline-flex items-center gap-1.5"),
  legendLine: cva("inline-block h-0 w-6 border-t-[2.5px]", {
    variants: { tone: { forth: "border-ink-soft", back: "border-dashed border-gold" } },
    defaultVariants: { tone: "forth" },
  }),
  buttons: cva("flex flex-wrap items-center gap-2"),
  texBox: cva("space-y-1 overflow-x-auto rounded-xl bg-elevated px-3 py-2 text-xs sm:text-sm"),
  /** One status card: left law, right law, inverse. */
  lamps: cva("grid grid-cols-1 gap-2"),
  lamp: cva("flex flex-col gap-1.5 rounded-2xl border-[1.5px] p-3 text-sm leading-relaxed", {
    variants: {
      lit: {
        true: "border-secondary surface-tint-secondary/12 text-ink",
        false: "border-line bg-canvas text-ink-soft",
      },
    },
    defaultVariants: { lit: false },
  }),
  lampHead: cva("flex flex-wrap items-center justify-between gap-2"),
  lampName: cva("font-display text-sm font-bold text-ink"),
  lampTag: cva("rounded-full px-2.5 py-0.5 text-xs font-bold", {
    variants: { lit: { true: "bg-secondary text-on-accent", false: "bg-primary text-on-accent" } },
    defaultVariants: { lit: false },
  }),
  trips: cva("grid grid-cols-1 gap-2 sm:grid-cols-2"),
  tripList: cva("space-y-1 rounded-xl border border-line bg-canvas p-2"),
  trip: cva("flex items-center justify-between gap-2 rounded-lg px-2 py-1 text-xs sm:text-sm", {
    variants: { ok: { true: "text-ink", false: "surface-tint-primary/10 text-ink" } },
    defaultVariants: { ok: true },
  }),
  tripMark: cva("h-4 w-4 shrink-0", {
    variants: { ok: { true: "text-secondary", false: "text-primary" } },
    defaultVariants: { ok: true },
  }),
  exist: cva("space-y-1.5 rounded-2xl bg-elevated p-3 text-sm leading-relaxed text-ink-soft"),
  table: cva("w-full border-collapse text-center text-sm"),
  th: cva("border-b border-line px-2 py-1.5 text-xs font-bold uppercase tracking-wider text-ink-muted"),
  td: cva("border-b border-line/60 px-2 py-1.5", {
    variants: {
      focus: { true: "surface-tint-gold/14", false: "" },
      differ: { true: "text-primary", false: "text-ink" },
    },
    defaultVariants: { focus: false, differ: false },
  }),
  cellButton: cva("cursor-pointer rounded-lg border px-2.5 py-1 font-bold transition-all", {
    variants: {
      differ: {
        true: "border-primary bg-primary/10 text-primary",
        false: "border-line bg-surface text-ink hover:border-gold",
      },
    },
    defaultVariants: { differ: false },
  }),
  rowButton: cva("cursor-pointer rounded-lg px-2.5 py-1 font-bold", {
    variants: { active: { true: "bg-gold text-slate-950", false: "bg-elevated text-ink" } },
    defaultVariants: { active: false },
  }),
  chain: cva("space-y-2"),
  step: cva("space-y-1 rounded-xl border-[1.5px] p-3 text-sm leading-relaxed transition-all", {
    variants: {
      state: {
        ok: "border-secondary surface-tint-secondary/10 text-ink",
        broken: "border-primary surface-tint-primary/10 text-ink",
        hidden: "border-dashed border-line bg-canvas text-ink-muted opacity-60",
      },
    },
    defaultVariants: { state: "hidden" },
  }),
  stepHead: cva("flex items-center gap-2 overflow-x-auto"),
  verdict: cva("rounded-2xl border p-3 text-sm font-semibold leading-relaxed", {
    variants: {
      ok: {
        true: "border-secondary surface-tint-secondary/14 text-ink",
        false: "border-primary surface-tint-primary/10 text-ink",
      },
    },
    defaultVariants: { ok: true },
  }),
};
