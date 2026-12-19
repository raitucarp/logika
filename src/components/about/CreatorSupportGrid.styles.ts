import { cva } from "class-variance-authority";

export const creatorSupport = {
  root: cva("grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12"),
  card: cva("flex flex-col justify-between gap-6 lg:col-span-7"),
  avatar: cva(
    "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-linear-135/srgb from-primary to-secondary font-display text-xl font-bold text-on-accent shadow-sm"
  ),
  roleBadge: cva(
    "inline-flex items-center gap-1 rounded-full bg-secondary/16 px-3 py-0.5 text-[11px] font-bold text-secondary"
  ),
  links: cva("flex flex-wrap items-center gap-3 border-t border-line pt-4"),
  link: cva("inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold", {
    variants: {
      tone: {
        primary: "bg-primary text-on-accent transition-transform hover:scale-[1.02]",
        outline: "border border-line-strong bg-surface transition-colors hover:bg-black/5 dark:hover:bg-white/5",
        ghost: "text-secondary",
      },
    },
    defaultVariants: { tone: "outline" },
  }),
};
