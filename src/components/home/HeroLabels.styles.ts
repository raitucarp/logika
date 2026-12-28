import { cva } from "class-variance-authority";

const state = (on: string, off: string, idle = "") => ({ state: { on, off, idle } });

/** A tag that steps back while another one is hovered, and while none is. */
const STEPPED_BACK_TAG = "bg-canvas/75 text-ink-secondary ring-line";

/** Quiet by design: a family-coloured dot and dotted leader, and a small frosted name tag.
 * The hovered tag firms up in its family colour; the rest step back. */
export const heroLabel = {
  root: cva("hero-label absolute size-0 transition-opacity duration-300", {
    variants: { phone: { true: "block", false: "hidden lg:block" }, ...state("z-10", "opacity-40") },
  }),
  leader: cva("absolute left-0 top-0 stroke-[var(--family)] transition-all duration-300", {
    variants: state(
      "[stroke-dasharray:none] [stroke-opacity:1] [stroke-width:1.8]",
      "[stroke-dasharray:2_3] [stroke-opacity:0.5] [stroke-width:1.2]",
      "[stroke-dasharray:2_3] [stroke-opacity:0.7] [stroke-width:1.2]"
    ),
  }),
  line: cva("", { variants: { at: { phone: "lg:hidden", laptop: "hidden lg:inline" } } }),
  dot: cva(
    "pointer-events-auto absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--family)] ring-2 ring-canvas/80 transition-transform duration-300",
    { variants: state("scale-150", "") }
  ),
  text: cva(
    "hero-label-tag pointer-events-auto absolute left-[var(--px)] top-[var(--py)] cursor-default whitespace-nowrap rounded-full border-l-2 border-[var(--family)] px-2 py-0.5 text-xs font-medium leading-tight shadow-sm ring-1 backdrop-blur-sm transition-[background-color,color,box-shadow] duration-300 [translate:var(--pt)_-50%] lg:left-[var(--lx)] lg:top-[var(--ly)] lg:[translate:var(--lt)_-50%]",
    {
      variants: state("bg-canvas text-ink-primary shadow-md ring-[var(--family)]", STEPPED_BACK_TAG, STEPPED_BACK_TAG),
    }
  ),
};
