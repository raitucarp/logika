import { cva } from "class-variance-authority";
import { heading } from "@/components/ui/recipes";

export const reviewSession = {
  panel: cva("paper-card mx-auto max-w-2xl space-y-5 rounded-3xl p-6 sm:p-8"),
  counter: cva("font-mono-code text-xs font-bold uppercase tracking-[0.14em] text-secondary"),
  symbol: cva("overflow-x-auto py-2 text-center text-3xl"),
  name: cva("text-center font-display text-3xl font-bold"),
  english: cva("block text-center text-sm font-normal italic text-ink-muted"),
  question: cva("text-center text-sm text-ink-soft"),
  answer: cva("paper-inset space-y-2 rounded-2xl p-5"),
  meaning: cva("text-base leading-relaxed"),
  detail: cva("text-sm text-ink-soft"),
  link: cva("font-semibold text-primary underline-offset-4 hover:underline"),
  actions: cva("flex flex-wrap justify-center gap-3"),
  button: cva("rounded-full px-5 py-2.5 text-sm font-semibold transition-transform hover:scale-[1.03]", {
    variants: {
      tone: {
        main: "bg-primary text-on-accent shadow-sm",
        quiet: "border border-ink-muted/40 text-ink",
      },
    },
    defaultVariants: { tone: "main" },
  }),
  heading: cva(heading({ level: "2xl" })),
  body: cva("text-sm text-ink-soft"),
  note: cva("text-center text-xs text-ink-muted"),
};
