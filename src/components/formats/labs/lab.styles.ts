import { cva } from "class-variance-authority";

/** Looks shared by every lab card in `formats/labs`. */
export const lab = {
  stack: cva("space-y-10"),
  headerRow: cva("flex flex-wrap items-center justify-between gap-3"),
  eyebrow: cva("text-xs font-bold tracking-wider", {
    variants: {
      tone: { primary: "text-primary", secondary: "text-secondary", gold: "text-gold" },
      caps: { true: "uppercase", false: "" },
    },
    defaultVariants: { tone: "primary", caps: true },
  }),
  title: cva("font-display text-2xl font-bold", {
    variants: { spaced: { true: "mt-1", false: "" } },
    defaultVariants: { spaced: true },
  }),
  label: cva("font-semibold text-ink-muted", {
    variants: {
      size: { xs: "text-xs", sm: "text-xs" },
      caps: { true: "uppercase tracking-wider", false: "" },
    },
    defaultVariants: { size: "sm", caps: false },
  }),
  badge: cva("rounded-full px-3.5 text-xs", {
    variants: {
      tone: {
        solid: "bg-primary py-1.5 font-bold text-on-accent",
        hint: "bg-elevated py-1.5 font-semibold text-secondary",
        selection: "bg-elevated py-1 font-mono-code font-bold",
      },
    },
    defaultVariants: { tone: "hint" },
  }),
  /** Segmented switch (e.g. spice / number label mode); each item is at least 44 px tall, the touch floor on phones. */
  segment: cva("flex items-center gap-1.5 rounded-full bg-elevated p-1"),
  segmentItem: cva(
    "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full px-3.5 py-1 text-xs font-semibold transition-all",
    {
      variants: { active: { true: "bg-surface", false: "bg-transparent" } },
      defaultVariants: { active: false },
    }
  ),
  /** Single-choice toggle tiles (rules, sample numbers, masks, n-buttons). */
  toggle: cva("cursor-pointer transition-all", {
    variants: {
      active: { true: "bg-primary text-on-accent", false: "text-ink" },
      shape: {
        pill: "rounded-full px-4 py-2 text-xs font-semibold",
        circle: "h-9 w-9 rounded-full text-xs font-bold",
        tile: "rounded-xl py-2.5 font-mono-code text-xs font-bold",
        block: "rounded-2xl border-[1.5px] px-4 py-2.5 text-sm font-bold",
      },
      outlined: { true: "", false: "" },
    },
    compoundVariants: [
      { active: false, outlined: false, className: "bg-elevated" },
      { active: false, outlined: true, className: "border-line bg-canvas" },
      { active: true, outlined: true, className: "border-primary" },
    ],
    defaultVariants: { active: false, shape: "pill", outlined: false },
  }),
  /**
   * Multi-select member chips; `fill: "data"` takes its colour from inline style. At least 44 px tall for touch,
   * and a one-letter chip is as wide as it is tall.
   */
  memberToggle: cva("inline-flex min-h-11 cursor-pointer items-center justify-center border text-xs transition-all", {
    variants: {
      active: { true: "", false: "bg-surface border-line" },
      shape: {
        letter: "min-w-11 rounded-lg px-2.5 py-1 font-mono-code font-bold",
        mono: "rounded-xl px-3.5 py-1.5 font-mono-code font-bold",
        label: "rounded-xl px-3 py-1.5 font-semibold",
      },
      fill: { data: "", secondary: "", setA: "", setB: "" },
      tone: { ink: "", soft: "" },
    },
    compoundVariants: [
      { active: false, tone: "ink", className: "text-ink" },
      { active: false, tone: "soft", className: "text-ink-soft" },
      { active: true, fill: "secondary", className: "border-line bg-secondary text-on-accent" },
      { active: true, fill: "data", className: "text-white" },
      { active: true, fill: "setA", className: "border-[#F06449] bg-[#F06449] text-slate-950" },
      { active: true, fill: "setB", className: "border-[#0f766e] bg-[#0f766e] text-white" },
    ],
    defaultVariants: { active: false, shape: "mono", fill: "data", tone: "soft" },
  }),
  setLabel: cva("text-xs font-bold uppercase tracking-wider", {
    variants: { set: { setA: "text-[#b43a29] dark:text-[#f06449]", setB: "text-[#0f766e] dark:text-[#2dd4bf]" } },
  }),
  /** Equal / different verdict banner. */
  resultBanner: cva("flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4", {
    variants: {
      isEqual: {
        true: "border-secondary surface-tint-secondary/16",
        false: "border-primary surface-tint-primary/14",
      },
    },
    defaultVariants: { isEqual: false },
  }),
  resultIcon: cva("h-5 w-5 shrink-0", {
    variants: { isEqual: { true: "text-secondary", false: "text-primary" } },
    defaultVariants: { isEqual: false },
  }),
  /** Framed Three.js stage with a floating caption. */
  stageFrame: cva("relative overflow-hidden rounded-2xl border border-line-strong"),
  stageCaption: cva("rounded-full px-3 py-1 text-xs", {
    variants: {
      tone: {
        glass: "bg-black/60 text-white/90 backdrop-blur-xs",
        amber: "bg-amber-500/90 font-mono-code font-bold text-slate-950",
      },
      floating: { true: "absolute bottom-2.5 left-3", false: "" },
    },
    defaultVariants: { tone: "glass", floating: false },
  }),
  stageOverlay: cva(
    "pointer-events-none absolute bottom-2.5 left-3 right-3 flex flex-wrap items-center justify-between gap-2"
  ),
};
