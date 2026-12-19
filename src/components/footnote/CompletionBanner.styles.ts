import { cva } from "class-variance-authority";

export const completionBanner = {
  layout: cva("flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center"),
  heading: cva("mt-2 font-display text-xl font-bold sm:text-2xl"),
  claim: cva(
    "inline-flex shrink-0 items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-on-accent transition-all",
    {
      variants: {
        completed: {
          true: "cursor-default bg-secondary opacity-80",
          false: "cursor-pointer bg-primary shadow-md",
        },
      },
      defaultVariants: { completed: false },
    }
  ),
};
