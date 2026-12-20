import { cva } from "class-variance-authority";

export const fabel = {
  badge: cva(
    "inline-flex items-center gap-1.5 rounded-full bg-gold/18 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-gold"
  ),
  page: cva("grid grid-cols-1 items-center gap-6 lg:grid-cols-12"),
  imageFrame: cva("overflow-hidden rounded-3xl border-2 border-line shadow-md"),
  image: cva("h-56 w-full object-cover sm:h-[330px]"),
  textColumn: cva("flex flex-col justify-between space-y-4 lg:col-span-6"),
  label: cva("text-xs font-bold uppercase tracking-widest", {
    variants: { tone: { primary: "text-primary", secondary: "text-secondary" } },
    defaultVariants: { tone: "primary" },
  }),
  pageText: cva("mt-3 text-lg font-medium leading-[1.7] sm:text-xl"),
  footer: cva("mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4"),
  nav: cva(
    "inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold disabled:opacity-35 sm:text-sm",
    {
      variants: {
        variant: {
          outline: "border border-line-strong",
          primary: "bg-primary text-on-accent",
        },
      },
      defaultVariants: { variant: "outline" },
    }
  ),
  dot: cva("h-2.5 cursor-pointer rounded-full transition-all", {
    variants: { active: { true: "w-[26px] bg-primary", false: "w-2.5 bg-line-strong" } },
    defaultVariants: { active: false },
  }),
  moral: cva("mt-2 font-display text-lg font-medium sm:text-xl"),
};
