import { cva } from "class-variance-authority";

/**
 * Widths (in letters, see `formula-width.ts`) a formula is sized for: it takes the smallest that holds it. Each size
 * fills the frame's width at that many letters and stays between a floor that is still readable and the old fixed
 * size, which short symbols keep. The sizes are written out because Tailwind only builds classes it can read here.
 */
export const FORMULA_WIDTH_TIERS = [4, 6, 8, 10, 12, 14, 16, 18, 21, 25] as const;
export type FormulaWidthTier = (typeof FORMULA_WIDTH_TIERS)[number];

/** A symbol drawn as large as its frame allows: one line, or two broken at its main relation, never wrapped. */
export const glossaryFormula = {
  /** The frame measures the space the formula may fill; the size classes read its width. */
  frame: cva("@container block w-full min-w-0"),
  lines: cva("flex flex-col gap-[0.2em] whitespace-nowrap leading-none", {
    variants: {
      look: { specimen: "items-center", card: "items-start" },
      /**
       * A long symbol on a card is written both ways: on one line where the card is wide (a desktop grid), broken in
       * two where it is narrow (a phone), switched by the frame's own width.
       */
      shows: { always: "", wide: "@max-[8rem]:hidden", narrow: "@min-[8rem]:hidden" },
      /**
       * Too wide for a card even at its smallest: it fades out at the edge, in every frame or only in a narrow one; the
       * entry's page shows it whole.
       */
      fades: {
        never: "",
        always: "[mask-image:linear-gradient(to_right,#000_calc(100%-1.25rem),transparent)]",
        whenNarrow: "@max-[8rem]:[mask-image:linear-gradient(to_right,#000_calc(100%-1.25rem),transparent)]",
      },
    },
  }),
  line: cva("block"),
  specimenSize: cva("", {
    variants: {
      width: {
        4: "[font-size:clamp(1rem,27cqi,3rem)] sm:[font-size:clamp(1rem,27cqi,3.75rem)]",
        6: "[font-size:clamp(1rem,18cqi,3rem)] sm:[font-size:clamp(1rem,18cqi,3.75rem)]",
        8: "[font-size:clamp(1rem,13.5cqi,3rem)] sm:[font-size:clamp(1rem,13.5cqi,3.75rem)]",
        10: "[font-size:clamp(1rem,10.8cqi,3rem)] sm:[font-size:clamp(1rem,10.8cqi,3.75rem)]",
        12: "[font-size:clamp(1rem,9cqi,3rem)] sm:[font-size:clamp(1rem,9cqi,3.75rem)]",
        14: "[font-size:clamp(1rem,7.7cqi,3rem)] sm:[font-size:clamp(1rem,7.7cqi,3.75rem)]",
        16: "[font-size:clamp(1rem,6.8cqi,3rem)] sm:[font-size:clamp(1rem,6.8cqi,3.75rem)]",
        18: "[font-size:clamp(1rem,6cqi,3rem)] sm:[font-size:clamp(1rem,6cqi,3.75rem)]",
        21: "[font-size:clamp(1rem,5.1cqi,3rem)] sm:[font-size:clamp(1rem,5.1cqi,3.75rem)]",
        25: "[font-size:clamp(1rem,4.3cqi,3rem)] sm:[font-size:clamp(1rem,4.3cqi,3.75rem)]",
      },
    },
  }),
  cardSize: cva("", {
    variants: {
      width: {
        4: "[font-size:clamp(0.6875rem,27cqi,1.25rem)] sm:[font-size:clamp(0.6875rem,27cqi,1.5rem)]",
        6: "[font-size:clamp(0.6875rem,18cqi,1.25rem)] sm:[font-size:clamp(0.6875rem,18cqi,1.5rem)]",
        8: "[font-size:clamp(0.6875rem,13.5cqi,1.25rem)] sm:[font-size:clamp(0.6875rem,13.5cqi,1.5rem)]",
        10: "[font-size:clamp(0.6875rem,10.8cqi,1.25rem)] sm:[font-size:clamp(0.6875rem,10.8cqi,1.5rem)]",
        12: "[font-size:clamp(0.6875rem,9cqi,1.25rem)] sm:[font-size:clamp(0.6875rem,9cqi,1.5rem)]",
        14: "[font-size:clamp(0.6875rem,7.7cqi,1.25rem)] sm:[font-size:clamp(0.6875rem,7.7cqi,1.5rem)]",
        16: "[font-size:clamp(0.6875rem,6.8cqi,1.25rem)] sm:[font-size:clamp(0.6875rem,6.8cqi,1.5rem)]",
        18: "[font-size:clamp(0.6875rem,6cqi,1.25rem)] sm:[font-size:clamp(0.6875rem,6cqi,1.5rem)]",
        21: "[font-size:clamp(0.6875rem,5.1cqi,1.25rem)] sm:[font-size:clamp(0.6875rem,5.1cqi,1.5rem)]",
        25: "[font-size:clamp(0.6875rem,4.3cqi,1.25rem)] sm:[font-size:clamp(0.6875rem,4.3cqi,1.5rem)]",
      },
    },
  }),
};
