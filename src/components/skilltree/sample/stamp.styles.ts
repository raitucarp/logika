import { cva } from "class-variance-authority";
import { fullOverlay } from "@/components/ui/recipes";

/**
 * A paper halo round written words: the ink stays legible where a stroke passes close by, as a scribe leaves the
 * paper bare around a word.
 */
export const PAPER_HALO =
  "[text-shadow:0_0_2px_var(--tree-paper),0_0_3px_var(--tree-paper),0_0_6px_var(--tree-paper),0_0_10px_var(--tree-paper)]";

/** Stamps (chapters), seals (skills) and gates, each a button with its carved shape and the words written beside it. */
export const stampLooks = {
  button: cva(
    "relative block rounded-full transition-transform duration-200 before:absolute before:-inset-2 before:content-[''] hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--tree-rubric)]",
    {
      variants: {
        size: {
          stamp: "h-[76px] w-[76px]",
          gate: "h-[40px] w-[40px]",
          kecil: "h-[30px] w-[30px]",
          utama: "h-[40px] w-[40px]",
          puncak: "h-[54px] w-[54px]",
        },
      },
      defaultVariants: { size: "stamp" },
    }
  ),
  shape: fullOverlay,
  icon: cva("absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2", {
    variants: { size: { stamp: "h-9 w-9", gate: "h-4 w-4", kecil: "h-3 w-3", utama: "h-4 w-4", puncak: "h-6 w-6" } },
    defaultVariants: { size: "stamp" },
  }),
  words: cva(`pointer-events-none absolute left-full top-1/2 -translate-y-1/2 text-left ${PAPER_HALO}`, {
    variants: {
      side: {
        right: "ml-3 w-[calc(var(--words-width,176px)/var(--field-scale,1))]",
        beside: "ml-[7px] w-[calc(var(--words-width,116px)/var(--field-scale,1))]",
      },
    },
    defaultVariants: { side: "right" },
  }),
  title: cva("block font-display", {
    variants: {
      side: {
        right: "text-[calc(15px/var(--field-scale,1))] font-semibold leading-tight",
        beside: "text-[calc(12px/var(--field-scale,1))] font-semibold leading-[1.2]",
      },
    },
    defaultVariants: { side: "right" },
  }),
  detail: cva("tree-secondary mt-0.5 block font-bold uppercase", {
    variants: {
      side: {
        right: "text-[calc(11px/var(--field-scale,1))] tracking-[0.1em]",
        beside: "text-[calc(11px/var(--field-scale,1))] tracking-[0.06em]",
      },
    },
    defaultVariants: { side: "right" },
  }),
};
