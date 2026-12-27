import { cva } from "class-variance-authority";
import { DRAWN_NODE_FOCUS } from "./drawn-node-focus";

/** Looks used only by the special-properties-of-relations labs. */
export const prop = {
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
  tabMark: cva("h-3.5 w-3.5 shrink-0"),
  relationBox: cva("overflow-x-auto rounded-xl bg-elevated px-3 py-2 text-xs sm:text-sm"),
  badgeGrid: cva("grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-3"),
  badge: cva(
    "flex cursor-pointer flex-col items-start gap-0.5 rounded-xl border-[1.5px] px-3 py-2 text-left transition-all",
    {
      variants: {
        earned: {
          true: "border-secondary surface-tint-secondary/12",
          false: "border-line bg-canvas opacity-80",
        },
        focused: { true: "ring-2 ring-gold ring-offset-1 ring-offset-surface", false: "" },
      },
      defaultVariants: { earned: false, focused: false },
    }
  ),
  badgeShort: cva("font-mono-code text-xs font-bold tracking-wider", {
    variants: { earned: { true: "text-secondary", false: "text-ink-muted" } },
    defaultVariants: { earned: false },
  }),
  badgeName: cva("text-xs font-bold text-ink"),
  badgeState: cva("text-xs font-semibold uppercase tracking-wider", {
    variants: { earned: { true: "text-secondary", false: "text-primary" } },
    defaultVariants: { earned: false },
  }),
  detail: cva("space-y-2 rounded-2xl border p-4 text-sm leading-relaxed", {
    variants: {
      tone: {
        idle: "border-line bg-elevated text-ink-soft",
        holds: "border-secondary surface-tint-secondary/10 text-ink",
        breaks: "border-primary surface-tint-primary/10 text-ink",
      },
    },
    defaultVariants: { tone: "idle" },
  }),
  detailTitle: cva("font-display text-base font-bold"),
  checklist: cva("space-y-1.5"),
  checkItem: cva("flex items-center justify-between gap-3 rounded-xl border px-3 py-2 text-sm", {
    variants: {
      ok: { true: "border-secondary surface-tint-secondary/10", false: "border-line bg-canvas" },
    },
    defaultVariants: { ok: false },
  }),
  checkTag: cva("rounded-full px-2.5 py-0.5 text-xs font-bold", {
    variants: {
      want: { true: "bg-secondary text-on-accent", false: "bg-primary text-on-accent" },
    },
    defaultVariants: { want: true },
  }),
  checkMark: cva("h-4 w-4 shrink-0", {
    variants: { ok: { true: "text-secondary", false: "text-ink-muted" } },
    defaultVariants: { ok: false },
  }),
  brief: cva("rounded-2xl border-2 border-dashed border-gold p-4 text-sm leading-relaxed text-ink"),
  success: cva(
    "rounded-2xl border border-secondary p-4 text-sm font-semibold leading-relaxed text-ink surface-tint-secondary/14"
  ),
  warn: cva("rounded-2xl border border-primary p-4 text-sm leading-relaxed text-ink surface-tint-primary/10"),
  note: cva("rounded-2xl bg-elevated p-4 text-sm leading-relaxed text-ink-soft"),
};
