import { cva } from "class-variance-authority";

export const storyMapping = {
  pair: cva("grid grid-cols-1 gap-3 border-b border-line pb-3 sm:grid-cols-2"),
  label: cva("text-[10px] font-bold uppercase tracking-wider", {
    variants: { tone: { primary: "text-primary", secondary: "text-secondary" } },
    defaultVariants: { tone: "primary" },
  }),
  value: cva("mt-0.5 text-sm font-semibold leading-snug"),
  formula: cva("overflow-x-auto rounded-xl bg-surface px-4 py-2"),
};
