import { cva } from "class-variance-authority";
import { DRAWN_NODE_FOCUS } from "./drawn-node-focus";

/** Looks used only by the function-basics labs ("Kincir Satu Jawaban"); layout and notes come from `prop`. */
export const functionBasics = {
  mapSvg: cva("h-auto w-full select-none"),
  node: cva(DRAWN_NODE_FOCUS, {
    variants: { readOnly: { true: "cursor-default", false: "cursor-pointer" } },
    defaultVariants: { readOnly: false },
  }),
  verdict: cva("space-y-2 rounded-2xl border p-4 text-sm leading-relaxed text-ink", {
    variants: {
      ok: { true: "border-secondary surface-tint-secondary/12", false: "border-primary surface-tint-primary/10" },
    },
    defaultVariants: { ok: false },
  }),
  verdictTitle: cva("font-display text-base font-bold", {
    variants: { ok: { true: "text-secondary", false: "text-primary" } },
    defaultVariants: { ok: false },
  }),
  argumentList: cva("space-y-1.5"),
  argumentItem: cva(
    "flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl border px-3 py-2 text-xs leading-relaxed sm:text-sm",
    {
      variants: {
        status: {
          one: "border-line bg-canvas text-ink-soft",
          none: "border-gold surface-tint-gold/10 text-ink",
          many: "border-primary surface-tint-primary/10 text-ink",
        },
      },
      defaultVariants: { status: "one" },
    }
  ),
  argumentDot: cva("h-2.5 w-2.5 shrink-0 rounded-full", {
    variants: { status: { one: "bg-secondary", none: "bg-gold", many: "bg-primary" } },
    defaultVariants: { status: "one" },
  }),
  slider: cva("w-full cursor-pointer accent-[var(--accent-primary)]"),
  sliderRow: cva("flex items-center gap-3"),
  inputValue: cva("min-w-10 rounded-lg bg-elevated px-2.5 py-1 text-center font-mono-code text-sm font-bold text-ink"),
  workGrid: cva("grid grid-cols-1 gap-2 sm:grid-cols-2"),
  workCard: cva("space-y-1 overflow-x-auto rounded-xl border border-line bg-canvas px-3 py-2 text-xs sm:text-sm"),
  agree: cva("inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold", {
    variants: { ok: { true: "bg-secondary text-on-accent", false: "bg-primary text-on-accent" } },
    defaultVariants: { ok: true },
  }),
  tableWrap: cva("overflow-x-auto rounded-xl border border-line"),
  table: cva("w-full border-collapse text-center font-mono-code text-xs"),
  th: cva("border-b border-line bg-elevated px-2 py-1.5 font-bold text-ink-muted"),
  td: cva("border-b border-line px-2 py-1.5", {
    variants: {
      focus: { true: "surface-tint-gold/16 font-bold text-ink", false: "text-ink-soft" },
    },
    defaultVariants: { focus: false },
  }),
  strip: cva("flex flex-wrap gap-1.5"),
  numberChip: cva("min-w-8 rounded-lg border px-2 py-1 text-center font-mono-code text-xs font-bold", {
    variants: {
      tone: {
        hit: "border-secondary bg-secondary text-on-accent",
        miss: "border-gold surface-tint-gold/14 text-ink",
        idle: "border-line bg-canvas text-ink-muted",
      },
    },
    defaultVariants: { tone: "idle" },
  }),
  caseList: cva("space-y-1.5"),
  caseRow: cva(
    "flex flex-wrap items-center gap-x-3 gap-y-1 overflow-x-auto rounded-xl border px-3 py-2 text-xs sm:text-sm",
    {
      variants: {
        hit: {
          true: "border-secondary surface-tint-secondary/12 text-ink",
          false: "border-line bg-canvas text-ink-muted",
        },
      },
      defaultVariants: { hit: false },
    }
  ),
  divider: cva("border-t border-line pt-5"),
  subTitle: cva("font-display text-lg font-bold text-ink"),
  smallNote: cva("text-xs leading-relaxed text-ink-soft"),
  stack: cva("space-y-3"),
  section: cva("space-y-4"),
};
