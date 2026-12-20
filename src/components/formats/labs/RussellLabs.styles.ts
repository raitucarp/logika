import { cva } from "class-variance-authority";

/** Looks used only by the Russell's-paradox labs. */
export const russell = {
  catalogGrid: cva("grid grid-cols-1 gap-3 md:grid-cols-2"),
  setCard: cva("space-y-2.5 rounded-2xl border p-4 transition-colors", {
    variants: {
      state: {
        open: "border-line bg-canvas",
        right: "border-secondary surface-tint-secondary/10",
        wrong: "border-primary surface-tint-primary/10",
      },
    },
    defaultVariants: { state: "open" },
  }),
  setTex: cva("overflow-x-auto text-base font-semibold"),
  choiceRow: cva("flex flex-wrap gap-2"),
  feedback: cva("text-xs leading-relaxed", {
    variants: { ok: { true: "text-secondary", false: "text-primary" } },
    defaultVariants: { ok: true },
  }),
  collection: cva("space-y-2 rounded-2xl bg-elevated p-4"),
  finalCard: cva("space-y-3 rounded-2xl border-2 border-dashed border-gold p-5"),
  note: cva("rounded-2xl bg-elevated p-4 text-sm leading-relaxed text-ink-soft"),
  chain: cva("space-y-2"),
  chainStep: cva("flex gap-3 rounded-xl border p-3 text-sm leading-relaxed", {
    variants: {
      final: {
        true: "border-primary surface-tint-primary/12 font-semibold text-ink",
        false: "border-line bg-canvas text-ink-soft",
      },
    },
    defaultVariants: { final: false },
  }),
  chainIndex: cva(
    "flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-elevated font-mono-code text-xs font-bold"
  ),
  verdict: cva(
    "rounded-2xl border border-gold p-4 text-sm font-semibold leading-relaxed text-ink surface-tint-gold/12"
  ),
  harborLayout: cva("grid grid-cols-1 gap-4 lg:grid-cols-2"),
  memberRow: cva("flex items-center justify-between gap-3 rounded-xl border px-3 py-2 text-sm", {
    variants: {
      passes: {
        true: "border-secondary surface-tint-secondary/10",
        false: "border-line bg-canvas opacity-75",
      },
    },
    defaultVariants: { passes: true },
  }),
  memberTag: cva("rounded-full px-2.5 py-0.5 text-xs font-bold", {
    variants: {
      passes: { true: "bg-secondary text-on-accent", false: "bg-elevated text-ink-muted" },
    },
    defaultVariants: { passes: true },
  }),
  formula: cva("overflow-x-auto rounded-xl bg-elevated px-4 py-3 text-center text-sm"),
};
