import { cva, type VariantProps } from "class-variance-authority";
import { flexBox } from "./layout";

/**
 * Small uppercase kicker above headings.
 * `layout: "icon"` (default) lines up a leading icon; use `layout: "text"` for a
 * plain-text kicker so it keeps normal inline flow (inline-flex changes the
 * surrounding line box and shifts the heading below by a few pixels).
 */
export const eyebrow = cva("uppercase", {
  variants: {
    layout: { icon: flexBox({ display: "inlineFlex", gap: "1.5" }), text: "" },
    tone: {
      primary: "text-primary",
      secondary: "text-secondary",
      gold: "text-gold",
      muted: "text-ink-muted",
      inverse: "text-white/85",
      inherit: "",
    },
    size: {
      xs: "text-[10px] tracking-wider",
      sm: "text-[11px] tracking-[0.14em]",
      kicker: "text-xs tracking-wider",
      widest: "text-xs tracking-widest",
      md: "text-xs tracking-[0.18em]",
      wide: "text-xs tracking-[0.2em]",
      label: "text-[12px] tracking-[0.14em]",
    },
    weight: { semibold: "font-semibold", bold: "font-bold" },
  },
  defaultVariants: { layout: "icon", tone: "primary", size: "md", weight: "semibold" },
});

/** Display headings (Fraunces/theme display font). */
export const heading = cva("font-display font-bold", {
  variants: {
    level: {
      hero: "text-4xl sm:text-6xl leading-[1.06] tracking-tight",
      page: "text-4xl sm:text-5xl leading-tight",
      display: "text-4xl sm:text-5xl",
      format: "text-3xl sm:text-5xl",
      section: "text-3xl sm:text-4xl",
      title: "text-2xl sm:text-3xl",
      "2xl": "text-2xl",
      xl: "text-xl",
      lg: "text-lg",
      card: "text-xl sm:text-2xl leading-snug",
      sub: "text-lg leading-snug",
      sm: "text-base",
    },
    spacing: { none: "", tight: "mt-1", normal: "mt-2" },
  },
  defaultVariants: { level: "title", spacing: "none" },
});

/** Body copy with palette-aware tones. */
export const text = cva("", {
  variants: {
    tone: {
      ink: "text-ink",
      soft: "text-ink-soft",
      muted: "text-ink-muted",
      primary: "text-primary",
      secondary: "text-secondary",
      gold: "text-gold",
      inverse: "text-white",
      inherit: "",
    },
    size: {
      "2xs": "text-[10px]",
      xs: "text-[11px]",
      sm: "text-xs",
      md: "text-sm",
      base: "text-base",
      lead: "text-lg sm:text-xl",
    },
    leading: { none: "", snug: "leading-snug", relaxed: "leading-relaxed" },
    weight: { normal: "", medium: "font-medium", semibold: "font-semibold", bold: "font-bold" },
  },
  defaultVariants: { tone: "soft", size: "md", leading: "relaxed", weight: "normal" },
});

export type TextVariants = VariantProps<typeof text>;

/** An inline link inside running text. */
export const textLink = cva("font-semibold text-primary underline underline-offset-4");

/** The quiet italic line under the title of a poem or a stream of thought. */
export const literarySubtitle = cva("mt-2 font-literary text-base italic text-ink-muted");
