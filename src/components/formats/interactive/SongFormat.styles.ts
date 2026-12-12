import { cva } from "class-variance-authority";

export const song = {
  hero: cva("grid grid-cols-1 items-end gap-8 p-6 sm:p-10 md:grid-cols-12"),
  cover: cva("mx-auto aspect-square w-full max-w-[250px] rounded-2xl object-cover shadow-2xl"),
  kicker: cva("inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-white/80"),
  play: cva(
    "inline-flex cursor-pointer items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-slate-900 transition-transform hover:scale-105"
  ),
  lyrics: cva("space-y-6 bg-black/25 px-6 py-8 backdrop-blur-md sm:px-10"),
  section: cva("cursor-pointer rounded-2xl p-5 transition-all", {
    variants: {
      active: {
        true: "scale-[1.01] bg-white/14",
        false: "opacity-65 hover:opacity-90",
      },
    },
    defaultVariants: { active: false },
  }),
  label: cva("text-xs font-bold uppercase tracking-widest text-amber-300"),
  lines: cva("space-y-1.5 font-display text-xl leading-relaxed sm:text-2xl"),
};
