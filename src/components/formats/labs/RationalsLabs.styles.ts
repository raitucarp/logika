import { cva } from "class-variance-authority";

/** Looks used only by the rational-number labs (Nek Saniah's tea bench in Kayu Aro, under Gunung Kerinci). */
export const rational = {
  layout: cva("grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]"),
  row: cva("flex flex-wrap items-center gap-2"),
  panel: cva("space-y-3"),
  note: cva("rounded-2xl bg-elevated p-4 text-sm leading-relaxed text-ink-soft"),
  /** The pegboard of pairs: a light tea-garden green by day, a deep leaf green by night. */
  board: cva(
    "overflow-x-auto rounded-2xl border-2 border-[#9fb879] bg-[#f1f5e4] p-2 dark:border-[#4d6638] dark:bg-[#1c2616]"
  ),
  /** At least 320 px wide, so the 16-unit labels never fall under 12 px on a phone (the board scrolls instead). */
  svg: cva("block h-auto w-full min-w-[320px]"),
  /** A clickable lattice point (an SVG group): its ring shows on hover and keyboard focus. */
  node: cva("cursor-pointer outline-none [&:focus-visible_.rat-ring]:opacity-100 [&:hover_.rat-ring]:opacity-100"),
  step: cva("rounded-xl border-[1.5px] p-3 text-sm leading-relaxed text-ink", {
    variants: {
      tone: {
        plain: "border-line bg-canvas",
        gold: "border-gold surface-tint-gold/12",
        ok: "border-secondary surface-tint-secondary/12",
        warn: "border-primary surface-tint-primary/10",
      },
    },
    defaultVariants: { tone: "plain" },
  }),
  label: cva("block text-xs font-bold uppercase tracking-wider text-ink-muted"),
  chips: cva("flex flex-wrap gap-1.5"),
  chip: cva("rounded-full border px-2.5 py-0.5 font-mono-code text-xs font-bold", {
    variants: {
      tone: {
        plain: "border-line bg-canvas text-ink",
        gold: "border-gold bg-gold/20 text-ink",
        teal: "border-secondary bg-secondary/15 text-ink",
      },
    },
    defaultVariants: { tone: "plain" },
  }),
  /** One side of the blend calculator: a class picker and its representatives. */
  side: cva("space-y-2 rounded-2xl border border-line bg-canvas p-3"),
  sideHead: cva("flex items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider", {
    variants: { tone: { gold: "text-gold", teal: "text-secondary" } },
    defaultVariants: { tone: "gold" },
  }),
  /** A sip of the blend's colour beside its name; the colour comes from inline style. */
  swatch: cva("inline-block h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"),
  result: cva("rounded-xl border-[1.5px] border-line bg-surface p-3 text-sm leading-relaxed text-ink"),
  resultHead: cva("mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink-muted"),
  history: cva("space-y-1 rounded-xl bg-elevated p-3 text-xs leading-relaxed text-ink-soft"),
  legend: cva("flex flex-wrap items-center gap-3 text-xs text-ink-muted"),
  legendItem: cva("inline-flex items-center gap-1.5"),
  dot: cva("inline-block h-3.5 w-3.5 rounded-full border-2", {
    variants: {
      kind: {
        gold: "border-gold bg-gold/70",
        teal: "border-secondary bg-secondary/70",
        tray: "rounded-sm border-[#5e3a20] bg-[#b07a44]",
      },
    },
    defaultVariants: { kind: "gold" },
  }),
};
