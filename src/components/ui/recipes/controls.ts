import { cva, type VariantProps } from "class-variance-authority";

/** The padding and type size of a small pill or chip. */
const SMALL_PILL = "px-3 py-1 text-xs";

/** Rounded pill labels (badges, tags, counters). */
export const pill = cva("inline-flex items-center gap-1 rounded-full", {
  variants: {
    tone: {
      primary: "bg-primary/13 text-primary",
      secondary: "bg-secondary/15 text-secondary",
      gold: "bg-gold/16 text-gold",
      neutral: "bg-elevated text-ink-soft",
      accent: "bg-elevated text-primary",
      solid: "bg-primary text-on-accent",
      onImage: "bg-black/65 backdrop-blur-xs text-amber-300",
      onImageMuted: "bg-black/70 backdrop-blur-sm text-white",
      /** No colour of its own, for pills whose colour comes from elsewhere. */
      none: "",
    },
    size: {
      xs: "px-2 py-0.5 text-[10px]",
      sm: "px-2.5 py-0.5 text-[11px]",
      md: SMALL_PILL,
      lg: "px-4 py-1.5 text-xs tracking-wide",
    },
    weight: { semibold: "font-semibold", bold: "font-bold" },
    caps: { true: "uppercase tracking-wider", false: "" },
    mono: { true: "font-mono-code", false: "" },
  },
  defaultVariants: { tone: "primary", size: "md", weight: "semibold", caps: false, mono: false },
});

/**
 * Buttons & button-like links. The focus ring is solid accent on a paper-coloured gap: a half-strength ring on
 * Tailwind's default white gap measured about 2.2:1 on the paper, below the 3:1 a focus indicator needs.
 * Every size except `inline` is at least 44 px tall, the touch floor on phones.
 */
export const button = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-semibold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:pointer-events-none disabled:opacity-45",
  {
    variants: {
      variant: {
        primary: "bg-primary text-on-accent shadow-sm hover:scale-[1.02] active:scale-[0.99]",
        hero: "bg-primary text-on-accent shadow-md hover:scale-[1.03] active:scale-[0.98]",
        secondary: "bg-secondary text-on-accent shadow-sm hover:scale-[1.02] active:scale-[0.99]",
        outline: "border border-line-strong bg-surface hover:bg-black/5 dark:hover:bg-white/5",
        ghost: "hover:bg-black/5 dark:hover:bg-white/5",
        subtle: "bg-elevated border border-transparent hover:opacity-90",
        link: "underline underline-offset-4 text-primary",
      },
      size: {
        xs: "min-h-11 px-3 text-[11px]",
        sm: "min-h-11 px-3.5 text-xs",
        cta: "min-h-11 px-5 py-2.5 text-xs",
        md: "min-h-11 px-5 text-sm",
        /** Padded (not fixed-height) md CTA pills, held at the 44 px touch floor. */
        mdPadded: "min-h-11 px-5 py-2.5 text-sm",
        lg: "px-6 py-3.5 text-sm",
        block: "min-h-11 w-full px-4 py-2 text-xs",
        xl: "h-12 px-7 text-base",
        icon: "size-11 p-0",
        inline: "p-0 text-sm",
      },
    },
    compoundVariants: [
      { variant: ["primary", "hero", "secondary", "outline", "ghost", "subtle"], className: "rounded-full" },
    ],
    defaultVariants: { variant: "primary", size: "md" },
  }
);

export type ButtonVariants = VariantProps<typeof button>;

/** Toggle chips (filters, segmented choices), at least 44 px tall for touch. Callers set `aria-pressed` too. */
export const chip = cva(
  "inline-flex min-h-11 items-center justify-center rounded-full font-semibold transition-all cursor-pointer",
  {
    variants: {
      active: {
        true: "bg-primary text-on-accent",
        false: "bg-elevated text-ink-soft",
      },
      size: {
        sm: SMALL_PILL,
        md: "px-4 py-1.5 text-sm",
      },
    },
    defaultVariants: { active: false, size: "sm" },
  }
);

/**
 * Text inputs. The border is ink at 55% (45% by night), about 3.7:1 on the paper; the shared line token is only
 * 1.7:1, too faint to show where the field is. Focus turns it solid accent with a soft ring around it.
 */
export const field = cva(
  "w-full rounded-xl border border-ink/55 bg-canvas text-sm text-ink placeholder:text-ink-muted focus-visible:outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/35 dark:border-ink/45",
  {
    variants: {
      size: { sm: "px-3 py-1.5", md: "px-4 py-2" },
      withIcon: { true: "pl-10", false: "" },
    },
    defaultVariants: { size: "md", withIcon: false },
  }
);

/** The rounded track that holds a row of segmented choices. */
export const segmentedControl = cva(
  "inline-flex items-center gap-0.5 rounded-full border border-line bg-surface p-1 shadow-sm"
);
