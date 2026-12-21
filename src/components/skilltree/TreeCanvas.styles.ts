import { cva } from "class-variance-authority";

/** The tree's game window. It carries data-mode="dark", so every token inside is the dark palette. */
export const treeCanvas = {
  // The frame owns the camera variables (shared with the world map's camera hooks).
  frame: cva(
    "dark relative h-[72svh] min-h-[480px] w-full touch-none select-none overflow-clip rounded-2xl border-2 border-gold/55 bg-canvas text-ink shadow-[0_0_0_1px_rgba(0,0,0,0.6),0_18px_50px_-12px_rgba(0,0,0,0.55),inset_0_0_0_3px_color-mix(in_oklab,var(--accent-gold)_18%,transparent)] outline-none [--k:0.5] [--tx:0px] [--ty:0px] focus-visible:ring-2 focus-visible:ring-gold lg:max-h-[800px]"
  ),
  /** Nebulae fixed to the window, behind the moving sky. */
  backdrop: cva(
    "pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,color-mix(in_oklab,var(--accent-secondary)_30%,transparent),transparent_62%),radial-gradient(circle_at_12%_88%,color-mix(in_oklab,var(--accent-primary)_24%,transparent),transparent_45%),radial-gradient(circle_at_88%_10%,color-mix(in_oklab,var(--accent-gold)_18%,transparent),transparent_42%)]"
  ),
  vignette: cva("pointer-events-none absolute inset-0 rounded-[14px] shadow-[inset_0_0_120px_30px_rgba(0,0,0,0.7)]"),
  world: cva(
    // The camera writes this layer's transform itself (see moveStage), never through inherited variables.
    "absolute left-0 top-0 origin-top-left transition-opacity duration-300",
    {
      variants: {
        ready: { true: "opacity-100", false: "opacity-0" },
        moving: { true: "will-change-transform", false: "" },
      },
      defaultVariants: { ready: false, moving: false },
    }
  ),
  toolbar: cva("absolute bottom-3 left-3 z-10 flex gap-1.5"),
  tool: cva(
    "flex h-10 w-10 items-center justify-center rounded-full border-2 border-gold/60 bg-[radial-gradient(circle_at_35%_30%,var(--bg-elevated),var(--bg-canvas))] text-gold shadow-[0_4px_12px_rgba(0,0,0,0.6)] transition hover:border-gold hover:text-ink hover:shadow-[0_0_14px_var(--accent-gold)]"
  ),
  panel: cva(
    "absolute z-20 overflow-y-auto overscroll-contain border-2 border-gold/50 bg-[linear-gradient(180deg,color-mix(in_oklab,var(--accent-gold)_14%,var(--bg-surface)),var(--bg-surface)_120px)] p-4 shadow-[0_16px_40px_rgba(0,0,0,0.7),0_0_30px_color-mix(in_oklab,var(--accent-gold)_18%,transparent)] max-md:inset-x-2 max-md:bottom-2 max-md:max-h-[58%] max-md:rounded-2xl md:bottom-3 md:right-3 md:top-3 md:w-[340px] md:rounded-2xl"
  ),
  close: cva(
    "float-right ml-2 flex h-7 w-7 items-center justify-center rounded-full border border-gold/50 bg-elevated text-gold hover:text-ink"
  ),
  hint: cva(
    "pointer-events-none absolute bottom-3 left-1/2 z-10 -translate-x-1/2 rounded-full border border-gold/40 bg-black/75 px-3 py-1.5 text-xs font-semibold text-gold transition-opacity",
    {
      variants: { shown: { true: "opacity-100", false: "opacity-0" } },
      defaultVariants: { shown: false },
    }
  ),
};
