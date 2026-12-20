import { cva } from "class-variance-authority";

export const guidedImagery = {
  media: cva("relative h-60 w-full overflow-hidden sm:h-72"),
  overlay: cva(
    "absolute inset-0 flex items-end justify-between gap-4 bg-gradient-to-t from-black/75 via-black/25 to-transparent p-6"
  ),
  stage: cva("text-xs uppercase tracking-widest text-amber-300"),
  timer: cva(
    "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-4 py-2 text-xs font-bold text-white backdrop-blur-md hover:bg-white/25"
  ),
  prompt: cva("font-literary text-xl leading-[1.9] sm:text-2xl"),
  cueLabel: cva("mb-1 block uppercase tracking-wider", {
    variants: { tone: { gold: "text-gold", primary: "text-primary" } },
  }),
  nav: cva("flex items-center justify-between border-t border-line pt-4"),
  navigationButton: cva("cursor-pointer rounded-full px-5 py-2 text-sm font-semibold disabled:opacity-35", {
    variants: {
      variant: {
        outline: "border border-line-strong",
        primary: "bg-primary text-on-accent",
      },
    },
    defaultVariants: { variant: "outline" },
  }),
};
