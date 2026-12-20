import { cva } from "class-variance-authority";

/** Looks used only by the operations-on-relations labs ("Bengkel Penenun Relasi"); graph looks come from `prop`. */
export const operations = {
  operationGrid: cva("grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3"),
  operationChip: cva("cursor-pointer rounded-xl border-[1.5px] px-3 py-2 text-left text-xs font-bold transition-all", {
    variants: {
      active: {
        true: "border-primary surface-tint-primary/12 text-ink",
        false: "border-line bg-canvas text-ink-soft",
      },
    },
    defaultVariants: { active: false },
  }),
  texStack: cva("space-y-1 overflow-x-auto rounded-xl bg-elevated px-3 py-2 text-xs sm:text-sm"),
  items: cva("space-y-1.5"),
  item: cva(
    "flex cursor-pointer flex-wrap items-baseline gap-x-3 gap-y-1 rounded-xl border px-3 py-2 text-left text-sm transition-all",
    {
      variants: {
        active: {
          true: "border-primary surface-tint-primary/10",
          false: "border-line bg-canvas",
        },
      },
      defaultVariants: { active: false },
    }
  ),
  itemTex: cva("shrink-0 font-bold text-ink"),
  itemLines: cva("flex min-w-0 flex-1 flex-col gap-0.5 text-xs leading-relaxed text-ink-soft"),
  steps: cva("space-y-1.5"),
  step: cva("flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border px-3 py-2 text-xs", {
    variants: {
      tone: {
        grew: "border-secondary surface-tint-secondary/10",
        still: "border-gold surface-tint-gold/10",
        latest: "border-primary surface-tint-primary/10",
      },
    },
    defaultVariants: { tone: "grew" },
  }),
  stepPower: cva("min-w-0 flex-1 overflow-x-auto"),
  chips: cva("flex flex-wrap gap-1.5"),
  freshChip: cva("rounded-lg px-2 py-0.5 font-mono-code text-xs font-bold", {
    variants: {
      tone: { fresh: "bg-primary text-on-accent", none: "bg-surface text-ink-muted" },
    },
    defaultVariants: { tone: "fresh" },
  }),
  pullChip: cva("cursor-pointer rounded-lg border px-2 py-0.5 font-mono-code text-xs font-bold transition-all", {
    variants: {
      state: {
        idle: "border-line bg-surface text-ink",
        own: "border-secondary bg-secondary text-on-accent",
        pulled: "border-primary bg-primary text-on-accent",
      },
    },
    defaultVariants: { state: "idle" },
  }),
  routeList: cva("space-y-1 rounded-2xl border border-line bg-canvas p-3 text-sm leading-relaxed text-ink"),
};
