import { cva } from "class-variance-authority";
import type { CssVariableStyle } from "@/lib/css-variables";

/**
 * A wash of colour so faint it reads as the paper's own warmth, in the hue a stage or chapter takes from its picture
 * (see `src/data/stage-tints.json`). It lies under the content of a positioned box; at night it is a touch lighter and
 * stronger, so the hue still shows on the dark paper. It fades from the box's top left corner. (The footer's stage
 * bands have their own, richer wash: `stage-wash` in globals.css.)
 * Set the hue with `hueWashStyleOf`.
 */
export const hueWash = cva([
  "isolate before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:content-['']",
  "before:bg-[linear-gradient(150deg,hsl(var(--wash-hue)_70%_48%/0.08),hsl(var(--wash-hue)_70%_48%/0.025)_55%,transparent)]",
  "dark:before:bg-[linear-gradient(150deg,hsl(var(--wash-hue)_60%_62%/0.11),hsl(var(--wash-hue)_60%_62%/0.035)_55%,transparent)]",
]);

/** The inline style that gives a `hueWash` box its hue, in degrees. */
export const hueWashStyleOf = (hue: number): CssVariableStyle => ({ "--wash-hue": hue });

/**
 * Fill, border colour and text colour of a bordered chip or cell, by how much it stands out. The element sets its own
 * `border` width; `secondary` has no border colour of its own.
 */
export const fillTone = cva("", {
  variants: {
    tone: {
      accent: "border-primary bg-primary text-on-accent",
      secondary: "bg-secondary text-on-accent shadow-sm",
      quiet: "border-line bg-surface text-ink-soft",
      faint: "border-dashed border-line bg-canvas text-ink-muted",
      parchmentLocked: "border-dashed border-[#8a7f6c] bg-[#efe8d8] text-[#6b6253]",
    },
  },
});
