import { cva } from "class-variance-authority";

/** The gate medallion in the middle of the tree (dark palette tokens). */
export const treeHub = {
  root: cva("pointer-events-none absolute"),
  aura: cva(
    "absolute -inset-24 rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--accent-gold)_45%,transparent)_0%,color-mix(in_oklab,var(--accent-primary)_18%,transparent)_45%,transparent_70%)] blur-xl"
  ),
  svg: cva("absolute inset-0"),
  outer: cva("fill-canvas/70 stroke-gold stroke-2 opacity-90"),
  tick: cva("stroke-gold [stroke-linecap:round]", {
    variants: { long: { true: "stroke-[3] opacity-90", false: "stroke-[1.5] opacity-50" } },
    defaultVariants: { long: false },
  }),
  frame: cva(
    "absolute overflow-hidden rounded-full bg-[conic-gradient(from_200deg,var(--accent-gold),color-mix(in_oklab,var(--accent-gold)_35%,white),var(--accent-gold),color-mix(in_oklab,var(--accent-gold)_45%,black),var(--accent-gold))] p-[7px] shadow-[0_0_60px_10px_color-mix(in_oklab,var(--accent-gold)_45%,transparent)]"
  ),
  image: cva("h-full w-full scale-[1.55] rounded-full object-cover"),
  plaque: cva(
    "absolute left-1/2 top-full mt-4 flex w-[520px] -translate-x-1/2 flex-col items-center gap-1 rounded-2xl border border-gold/50 bg-[linear-gradient(180deg,color-mix(in_oklab,var(--accent-gold)_22%,var(--bg-surface)),var(--bg-canvas))] px-6 py-3 shadow-[0_10px_30px_rgba(0,0,0,0.6)]"
  ),
  title: cva(
    "font-display text-[30px] font-bold uppercase tracking-[0.18em] text-gold [text-shadow:0_0_14px_var(--accent-gold)]"
  ),
  statistic: cva("text-[15px] font-semibold text-ink-soft"),
  figure: cva("text-ink"),
};
