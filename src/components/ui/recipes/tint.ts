import { cva } from "class-variance-authority";
import type { CssVariableStyle } from "@/lib/css-variables";

/**
 * A wash of colour so faint it reads as the paper's own warmth, in the hue a stage or chapter takes from its picture
 * (see `src/data/stage-tints.json`). It lies under the content of a positioned box; at night it is a touch lighter and
 * stronger, so the hue still shows on the dark paper.
 * Set the hue with `hueWashStyleOf`.
 */
export const hueWash = cva(
  "isolate before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:content-['']",
  {
    variants: {
      /** A card fades from its top left corner; a full-width band keeps an even hue from edge to edge. */
      spread: {
        corner: [
          "before:bg-[linear-gradient(150deg,hsl(var(--wash-hue)_70%_48%/0.08),hsl(var(--wash-hue)_70%_48%/0.025)_55%,transparent)]",
          "dark:before:bg-[linear-gradient(150deg,hsl(var(--wash-hue)_60%_62%/0.11),hsl(var(--wash-hue)_60%_62%/0.035)_55%,transparent)]",
        ],
        band: [
          "before:bg-[linear-gradient(100deg,hsl(var(--wash-hue)_70%_48%/0.075),hsl(var(--wash-hue)_70%_48%/0.035)_60%,hsl(var(--wash-hue)_70%_48%/0.05))]",
          "dark:before:bg-[linear-gradient(100deg,hsl(var(--wash-hue)_60%_62%/0.09),hsl(var(--wash-hue)_60%_62%/0.04)_60%,hsl(var(--wash-hue)_60%_62%/0.06))]",
        ],
      },
    },
    defaultVariants: { spread: "corner" },
  }
);

/** The inline style that gives a `hueWash` box its hue, in degrees. */
export const hueWashStyleOf = (hue: number): CssVariableStyle => ({ "--wash-hue": hue });
