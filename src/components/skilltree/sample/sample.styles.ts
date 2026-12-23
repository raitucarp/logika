import { cva } from "class-variance-authority";

/**
 * The paper and its inks, as variables every drawing in the sample reads. By day the Realisme Daluang palette of the 3D
 * scenes (bark paper, indigo-black ink, soga red, gold); at night (the site's dark mode) a warm deep nila, written on in
 * lime-white, never black.
 */
const PAPER_INKS =
  "[--tree-paper:#f1e6cf] [--tree-ink:#181c26] [--tree-pencil:#62584a] [--tree-prada:#b58124] [--tree-rubric:#b43a29] " +
  "dark:[--tree-paper:#232843] dark:[--tree-ink:#efe5cf] dark:[--tree-pencil:#9aa0bd] dark:[--tree-prada:#e6bf66] dark:[--tree-rubric:#ef8a6c]";

export const sampleLooks = {
  root: cva("space-y-4"),
  toolbar: cva("flex flex-wrap items-center justify-between gap-3"),
  frame: cva(
    `${PAPER_INKS} relative overflow-hidden rounded-xl border border-[color-mix(in_oklab,var(--tree-ink)_25%,transparent)] bg-[var(--tree-paper)] text-[var(--tree-ink)] shadow-[inset_0_0_60px_color-mix(in_oklab,var(--tree-ink)_10%,transparent)]`
  ),
  fibres: cva(
    "pointer-events-none absolute inset-0 opacity-80 mix-blend-multiply dark:opacity-40 dark:mix-blend-screen"
  ),
  scroller: cva("relative overflow-hidden py-3"),
  stage: cva("origin-center"),
  /** Secondary words carry the `tree-secondary` class; a drawing shrunk far leaves them out. */
  field: cva("relative mx-auto shrink-0", {
    variants: { compact: { true: "[&_.tree-secondary]:hidden", false: "" } },
    defaultVariants: { compact: false },
  }),
  strokes: cva("pointer-events-none absolute inset-0 h-full w-full overflow-visible"),
  spot: cva("absolute", {
    variants: { centred: { true: "-translate-x-1/2 -translate-y-1/2", false: "" } },
    defaultVariants: { centred: true },
  }),
  levelNote: cva("px-5 pt-4 font-display text-sm italic text-[color-mix(in_oklab,var(--tree-ink)_70%,transparent)]"),
  legend: cva(
    "flex flex-wrap items-center gap-x-5 gap-y-2.5 border-t border-[color-mix(in_oklab,var(--tree-ink)_18%,transparent)] px-5 py-3 text-xs text-[var(--tree-ink)]"
  ),
  legendItem: cva("inline-flex items-center gap-2"),
  legendSwatch: cva("relative h-7 w-7 shrink-0"),
};

/** The two switches above the drawing: the zoom level and whose progress is shown. */
export const switchLooks = {
  bar: cva("flex flex-wrap items-center gap-3"),
  group: cva("inline-flex items-center gap-1 rounded-full border border-line bg-surface p-1"),
  label: cva("px-2 text-[11px] font-bold uppercase tracking-wider text-ink-muted"),
  option: cva(
    "rounded-full px-3 py-1.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-secondary",
    {
      variants: {
        chosen: { true: "bg-ink text-canvas", false: "text-ink-soft hover:text-ink" },
      },
      defaultVariants: { chosen: false },
    }
  ),
};
