import { cva, type VariantProps } from "class-variance-authority";

/** A flat panel on the page colour with a hairline border. */
const CANVAS_PANEL = "bg-canvas border border-line";

/**
 * Paper surfaces of the Editorial Almanac system.
 * `card` = raised paper (`.paper-card`), `inset` = recessed well,
 * `canvas`/`elevated` = flat tinted panels, `dashed` = locked/placeholder.
 */
export const surface = cva("", {
  variants: {
    variant: {
      card: "paper-card",
      inset: "paper-inset",
      canvas: CANVAS_PANEL,
      elevated: "bg-elevated border border-line",
      plain: "bg-surface border border-line",
      dashed: "bg-canvas border border-dashed border-line-strong",
      ghost: "",
    },
    radius: {
      none: "",
      lg: "rounded-lg",
      xl: "rounded-xl",
      "2xl": "rounded-2xl",
      "3xl": "rounded-3xl",
      hero: "rounded-[2rem]",
    },
    padding: {
      none: "",
      frame: "p-1.5",
      xs: "p-3",
      sm: "p-4",
      base: "p-6",
      compact: "p-5 sm:p-6",
      md: "p-5 sm:p-7",
      lg: "p-6 sm:p-8",
      xl: "p-6 sm:p-10",
    },
    interactive: { true: "paper-card-interactive group", false: "" },
    ambient: { true: "ambient-surface-gradient", false: "" },
    clip: { true: "overflow-hidden", false: "" },
  },
  defaultVariants: {
    variant: "card",
    radius: "3xl",
    padding: "none",
    interactive: false,
    ambient: false,
    clip: false,
  },
});

export type SurfaceVariants = VariantProps<typeof surface>;

/** Small framed box used for formulas, analogies and callouts. */
export const callout = cva("rounded-xl max-w-full", {
  variants: {
    tone: {
      canvas: CANVAS_PANEL,
      formula: "bg-canvas border border-line-strong overflow-x-auto",
      gold: "canvas-tint-gold/10 border border-line",
      primary: "bg-primary/10 border border-primary/25",
      secondary: "bg-secondary/10 border border-secondary/25",
      elevated: "bg-elevated",
    },
    size: {
      sm: "px-3 py-2 text-xs",
      md: "px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed",
      lg: "px-4 py-3 text-sm leading-relaxed",
      formula: "px-4 py-2.5",
    },
  },
  defaultVariants: { tone: "canvas", size: "md" },
});

/** Square icon holder (badges, toasts, feature cards). */
export const iconTile = cva("inline-flex shrink-0 items-center justify-center", {
  variants: {
    tone: {
      primary: "bg-primary/15 text-primary",
      secondary: "bg-secondary/15 text-secondary",
      gold: "bg-gold/18 text-gold",
      neutral: "bg-elevated text-ink-soft",
      solid: "bg-primary text-on-accent",
    },
    size: {
      sm: "h-8 w-8 rounded-lg",
      md: "h-10 w-10 rounded-xl",
      lg: "h-12 w-12 rounded-2xl",
    },
  },
  defaultVariants: { tone: "primary", size: "md" },
});

/** The dimmed, softly blurred page behind a dialog or sheet. */
export const dialogBackdrop = cva("fixed inset-0 z-50 bg-black/40 backdrop-blur-xs");
