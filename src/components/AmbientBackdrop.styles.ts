import { cva } from "class-variance-authority";

/**
 * Palette-driven atmosphere layers. Gradients use Tailwind gradient utilities
 * (`bg-radial-[…]` + `from-*`/`via-*`/`to-*` stops) so they follow the active palette.
 */
export const ambientBackdrop = {
  progress: cva(
    "pointer-events-none fixed left-0 right-0 top-0 z-[60] h-[2.5px] origin-left bg-linear-[90deg] from-primary via-gold to-secondary"
  ),
  layer: cva("pointer-events-none fixed inset-0 z-0 overflow-hidden"),
  /** 38px hairline grid drawn with the palette `--grid-line` colour. */
  grid: cva(
    "absolute inset-0 bg-size-[38px_38px] opacity-85 bg-[linear-gradient(to_right,var(--grid-line)_1px,transparent_1px),linear-gradient(to_bottom,var(--grid-line)_1px,transparent_1px)]"
  ),
  orb: cva("absolute -inset-x-24", {
    variants: { place: { top: "-top-24 h-[85vh]", bottom: "-bottom-24 h-[75vh]" } },
  }),
  glow: cva("absolute inset-0 to-transparent", {
    variants: {
      at: {
        topLeft: "bg-radial-[circle_at_18%_14%] from-primary/14 to-52%",
        topRight: "bg-radial-[circle_at_86%_18%] from-secondary/14 to-50%",
        bottom: "bg-radial-[circle_at_52%_88%] from-gold/15 to-54%",
      },
    },
  }),
  spotlight: cva(
    "absolute hidden h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-radial-[circle] from-gold/13 via-primary/6 via-38% to-transparent to-70% md:block"
  ),
};
