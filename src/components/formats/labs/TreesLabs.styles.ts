import { cva } from "class-variance-authority";
import { DRAWN_NODE_FOCUS } from "./drawn-node-focus";

/** Looks used only by the trees labs ("Beringin Silsilah"); layout rows and notes come from `prop`. */
export const tree = {
  svg: cva("h-auto w-full select-none"),
  knot: cva(DRAWN_NODE_FOCUS, {
    variants: { readOnly: { true: "cursor-default", false: "cursor-pointer" } },
    defaultVariants: { readOnly: false },
  }),
  conditionList: cva("space-y-2"),
  condition: cva("space-y-1.5 rounded-xl border-[1.5px] px-3 py-2.5 text-sm leading-relaxed", {
    variants: {
      status: {
        holds: "border-secondary surface-tint-secondary/10 text-ink",
        breaks: "border-primary surface-tint-primary/10 text-ink",
        pending: "border-line bg-canvas text-ink-soft opacity-75",
      },
    },
    defaultVariants: { status: "pending" },
  }),
  conditionHead: cva("flex items-center justify-between gap-2"),
  conditionName: cva("font-display text-sm font-bold"),
  statusTag: cva("rounded-full px-2.5 py-0.5 text-xs font-bold", {
    variants: {
      status: {
        holds: "bg-secondary text-on-accent",
        breaks: "bg-primary text-on-accent",
        pending: "bg-elevated text-ink-muted",
      },
    },
    defaultVariants: { status: "pending" },
  }),
  conditionNote: cva("text-ink-soft"),
  lists: cva("grid grid-cols-1 gap-2 sm:grid-cols-2"),
  list: cva("space-y-1 rounded-xl border px-3 py-2 text-sm", {
    variants: {
      tone: {
        ancestors: "border-secondary surface-tint-secondary/10",
        children: "border-gold surface-tint-gold/10",
        descendants: "border-line bg-canvas",
        parent: "border-line bg-canvas",
      },
    },
    defaultVariants: { tone: "descendants" },
  }),
  chips: cva("flex flex-wrap gap-1.5"),
  chip: cva("rounded-lg px-2 py-0.5 font-mono-code text-xs font-bold", {
    variants: {
      lit: { true: "bg-gold text-slate-950", false: "bg-surface text-ink" },
    },
    defaultVariants: { lit: false },
  }),
  branchChip: cva("cursor-pointer rounded-lg border px-2 py-0.5 font-mono-code text-xs font-bold transition-all", {
    variants: {
      active: { true: "border-gold bg-gold text-slate-950", false: "border-line bg-surface text-ink" },
    },
    defaultVariants: { active: false },
  }),
  choiceRow: cva("flex flex-wrap gap-2"),
  choice: cva(
    "flex cursor-pointer flex-col items-start rounded-xl border-[1.5px] px-3 py-1.5 text-left transition-all",
    {
      variants: {
        state: {
          idle: "border-line bg-canvas hover:border-gold",
          dead: "border-primary surface-tint-primary/10",
        },
      },
      defaultVariants: { state: "idle" },
    }
  ),
  choiceId: cva("font-mono-code text-xs font-bold text-ink"),
  choiceTag: cva("text-xs font-semibold", {
    variants: { infinite: { true: "text-secondary", false: "text-ink-muted" } },
    defaultVariants: { infinite: false },
  }),
  pathRow: cva("flex flex-wrap items-center gap-1 rounded-xl bg-elevated px-3 py-2 font-mono-code text-xs"),
  pathStep: cva("rounded-md bg-surface px-1.5 py-0.5 font-bold text-ink"),
};
