import { cva } from "class-variance-authority";

/** Leans of the cards behind the top one; hover and focus fan them a little wider. */
const BACK_CARD = [
  "absolute inset-0 rounded-xl border border-line bg-elevated shadow-sm transition-transform duration-300 ease-out",
  "motion-reduce:transition-none",
];

/**
 * A chapter as a deck of cards. Closed, it shows its top card with two more fanned behind it, beside the chapter's
 * name and count; open, it spans the whole row and deals its cards into a grid below.
 */
export const glossaryDeck = {
  root: cva("scroll-mt-32", {
    variants: { open: { true: "col-span-full", false: "" } },
  }),
  heading: cva("block"),
  toggle: cva(
    [
      "group/deck flex w-full items-center gap-5 rounded-3xl border p-4 text-left transition-colors sm:p-5",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
    ],
    {
      variants: {
        open: {
          true: "border-line-strong bg-surface shadow-sm",
          false: "border-line bg-canvas/60 hover:border-line-strong hover:bg-surface",
        },
      },
    }
  ),
  stack: cva("relative ml-2 h-32 w-24 shrink-0 sm:h-36 sm:w-28"),
  backCard: cva(BACK_CARD, {
    variants: {
      layer: {
        far: "-translate-x-1.5 -rotate-[9deg] group-hover/deck:-translate-x-3 group-hover/deck:-rotate-[16deg] group-focus-visible/deck:-translate-x-3 group-focus-visible/deck:-rotate-[16deg]",
        near: "translate-x-1 rotate-[5deg] group-hover/deck:translate-x-2.5 group-hover/deck:rotate-[10deg] group-focus-visible/deck:translate-x-2.5 group-focus-visible/deck:rotate-[10deg]",
      },
      open: { true: "opacity-0", false: "" },
    },
  }),
  topCard: cva(
    "paper-card absolute inset-0 flex flex-col items-center justify-center gap-1.5 overflow-hidden rounded-xl p-2 shadow-md"
  ),
  topPicture: cva(
    "size-16 sm:size-18 dark:[filter:brightness(0.92)_drop-shadow(0_0_1px_rgba(246,240,228,0.55))_drop-shadow(0_0_6px_rgba(246,240,228,0.12))]"
  ),
  topFace: cva("max-w-full truncate text-center font-display text-sm font-bold leading-tight text-ink"),
  label: cva("flex min-w-0 flex-1 flex-col gap-1"),
  number: cva("text-xs font-semibold uppercase tracking-widest text-primary"),
  title: cva("font-display text-lg font-bold leading-snug text-ink sm:text-xl"),
  counts: cva("text-sm text-ink-muted"),
  hint: cva("mt-1 inline-flex items-center gap-1 text-xs font-semibold text-primary"),
  hintIcon: cva("h-3.5 w-3.5 transition-transform motion-reduce:transition-none", {
    variants: { open: { true: "rotate-180", false: "" } },
  }),
  cards: cva("mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4"),
  dealtCard: cva("min-w-0"),
  loading: cva("mt-4 py-6 text-center text-sm text-ink-muted"),
  closeRow: cva("mt-4 flex justify-center"),
  close: cva(
    "inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink-soft shadow-sm transition-colors hover:border-line-strong hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
  ),
  controls: cva("inline-flex items-center gap-0.5 rounded-full border border-line bg-surface p-1 shadow-sm"),
  control: cva(
    "rounded-full px-3.5 py-1.5 text-xs font-semibold text-ink-soft transition-colors hover:bg-black/5 hover:text-ink dark:hover:bg-white/5"
  ),
};
