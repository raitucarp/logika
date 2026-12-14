import { cva } from "class-variance-authority";

export const homeHero = {
  // overflow-clip, not hidden: a hidden box is a scroll container and would capture the scroll timelines.
  section: cva("almanac-hero-mesh relative isolate overflow-clip border-b border-line"),
  // Room under the buttons for the shore, the one band of the panorama the card never covers.
  grid: cva("pointer-events-none relative z-10 mx-auto max-w-7xl px-3 pb-[19rem] pt-8 sm:px-6 sm:pb-[24rem] sm:pt-16 lg:pb-52 lg:pt-20"),
  // A frosted card so the copy and buttons stay crisp over the panorama.
  copy: cva(
    "hero-copy pointer-events-auto max-w-2xl space-y-6 rounded-[2rem] bg-canvas/70 p-5 shadow-[var(--shadow-tactile)] ring-1 ring-line backdrop-blur-md backdrop-saturate-150 sm:p-8 lg:max-w-[48%] lg:bg-canvas/60"
  ),
  ctas: cva("flex flex-wrap items-center gap-3 pt-2"),
};

/**
 * Layer boxes are fractions of the stage (on laptops, of its --frame: see globals.css), so the
 * panorama keeps its depth at any width. Each
 * layer is a band of small vignettes; the bands climb as they recede (shore, village, middle hills,
 * far ridge, sky) so every vignette keeps its own air. On laptops they fill the stage right of the
 * copy card, with only the shore running beneath it; on phones and tablets the card covers most of
 * the stage, so the bands are pinned in rem to the room under the buttons and the middle hills,
 * which would only crowd that strip, are left out.
 */
export const heroArt = {
  stage: cva("hero-stage pointer-events-none absolute inset-0 select-none overflow-clip"),
  // A layer is a box with the art's own aspect, so labels placed in % stay on their elements.
  layer: cva("hero-layer absolute aspect-[1584/672]", {
    variants: {
      layer: {
        sky: "right-[-30%] top-0 w-[200%] sm:right-[-10%] sm:w-[130%] lg:right-[calc(var(--gutter)_+_var(--frame)*0.04)] lg:top-[2%] lg:w-[calc(var(--frame)*0.92)]",
        far: "bottom-[19rem] right-[-20%] w-[140%] sm:bottom-[22rem] sm:right-[-4%] sm:w-[92%] lg:bottom-[50%] lg:right-[calc(var(--gutter)_-_var(--frame)*0.03)] lg:w-[calc(var(--frame)*0.56)]",
        mid: "hidden lg:block lg:bottom-[31%] lg:left-auto lg:right-[var(--gutter)] lg:w-[calc(var(--frame)*0.53)]",
        village: "bottom-[6.5rem] left-[-8%] w-[140%] sm:bottom-[7rem] sm:left-[-3%] sm:w-full lg:bottom-[12%] lg:left-auto lg:right-[var(--gutter)] lg:w-[calc(var(--frame)*0.53)]",
        front: "bottom-[-1.5rem] left-[-4%] w-[150%] sm:left-0 sm:w-full lg:bottom-[-5%] lg:left-auto lg:right-[var(--gutter)] lg:w-[calc(var(--frame)*0.86)]",
      },
    },
  }),
  // Tone by depth (globals.css): the far ridge and middle hills recede into haze, the shore stays boldest.
  art: cva("absolute inset-0 h-full w-full max-w-none", {
    variants: {
      tone: {
        sky: "hero-sky",
        far: "hero-tone-far",
        mid: "hero-tone-mid",
        village: "art-adaptive-soft",
        front: "art-adaptive-soft",
        lit: "art-adaptive-soft",
      },
    },
  }),
  // On laptops a left-to-right wash backs up the frosted card; on phones the card alone is enough.
  readingWash: cva(
    "absolute inset-x-0 top-0 hidden lg:block lg:h-[80%] lg:w-[58%] lg:bg-gradient-to-r lg:from-canvas/85 lg:via-canvas/40 lg:[mask-image:linear-gradient(to_bottom,#000_55%,transparent)]"
  ),
  floorFade: cva("absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-canvas to-transparent sm:h-24"),
};

/** The hover spotlight: a veil over the whole panorama and the hovered element lifted above it. */
export const heroSpot = {
  veil: cva("absolute inset-0 bg-canvas/65 transition-opacity duration-300", {
    variants: { on: { true: "opacity-100", false: "opacity-0" } },
  }),
  glow: cva(
    "transition-opacity duration-300 [filter:drop-shadow(0_0_1.5px_var(--family))_drop-shadow(0_0_10px_var(--family))]",
    { variants: { on: { true: "opacity-100", false: "opacity-0" } } }
  ),
  cut: cva("transition-[clip-path] duration-300"),
};
