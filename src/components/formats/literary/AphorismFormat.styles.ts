import { cva } from "class-variance-authority";
import { fillTone } from "@/components/ui/recipes";

export const aphorism = {
  counter: cva("font-mono-code text-xs uppercase tracking-widest text-gold"),
  quote: cva("mx-auto mt-4 max-w-2xl font-display text-2xl font-bold leading-snug sm:text-4xl"),
  nav: cva("inline-flex cursor-pointer items-center gap-1.5 rounded-full text-xs font-semibold", {
    variants: {
      variant: {
        outline: "border border-line-strong bg-surface px-4 py-2 hover:bg-black/5 dark:hover:bg-white/5",
        primary: "bg-primary px-5 py-2 text-on-accent",
      },
    },
    defaultVariants: { variant: "outline" },
  }),
  number: cva("h-10 w-10 cursor-pointer rounded-full border font-mono-code text-xs font-bold transition-all", {
    variants: {
      active: {
        true: fillTone({ tone: "accent" }),
        false: fillTone({ tone: "quiet" }),
      },
    },
    defaultVariants: { active: false },
  }),
};
