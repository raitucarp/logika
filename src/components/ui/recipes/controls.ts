import { cva, type VariantProps } from "class-variance-authority";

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
    },
    size: {
      xs: "px-2 py-0.5 text-[10px]",
      sm: "px-2.5 py-0.5 text-[11px]",
      md: "px-3 py-1 text-xs",
      lg: "px-4 py-1.5 text-xs tracking-wide",
    },
    weight: { semibold: "font-semibold", bold: "font-bold" },
    caps: { true: "uppercase tracking-wider", false: "" },
    mono: { true: "font-mono-code", false: "" },
  },
  defaultVariants: { tone: "primary", size: "md", weight: "semibold", caps: false, mono: false },
});

/** Buttons & button-like links. */
export const button = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-semibold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-45",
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
        xs: "h-7 px-3 text-[11px]",
        sm: "h-8 px-3.5 text-xs",
        cta: "px-5 py-2.5 text-xs",
        md: "h-10 px-5 text-sm",
        /** Padded (not fixed-height) md: 42px tall CTA pills. */
        mdPadded: "px-5 py-2.5 text-sm",
        lg: "px-6 py-3.5 text-sm",
        block: "w-full px-4 py-2 text-xs",
        xl: "h-12 px-7 text-base",
        icon: "h-9 w-9 p-0",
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

/** Toggle chips (filters, segmented choices). */
export const chip = cva("rounded-full font-semibold transition-all cursor-pointer", {
  variants: {
    active: {
      true: "bg-primary text-on-accent",
      false: "bg-elevated text-ink-soft",
    },
    size: {
      sm: "px-3 py-1 text-xs",
      md: "px-4 py-1.5 text-sm",
    },
  },
  defaultVariants: { active: false, size: "sm" },
});

/** Text inputs. */
export const field = cva(
  "w-full rounded-xl border border-line-strong bg-canvas text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-primary/60",
  {
    variants: {
      size: { sm: "px-3 py-1.5", md: "px-4 py-2" },
      withIcon: { true: "pl-10", false: "" },
    },
    defaultVariants: { size: "md", withIcon: false },
  }
);
