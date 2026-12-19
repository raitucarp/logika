import { cva } from "class-variance-authority";

export const productGrid = {
  grid: cva("grid gap-1.5 overflow-x-auto"),
  corner: cva("flex items-end justify-center pb-1 text-xs font-semibold uppercase tracking-wider text-ink-muted"),
  /** Column / row heads carry the set colour of the axis they belong to. */
  head: cva("flex items-center justify-center rounded-xl px-2 py-1.5 font-mono-code text-xs font-bold", {
    variants: { axis: { setA: "bg-[#F06449] text-slate-950", setB: "bg-[#0f766e] text-white" } },
  }),
  cell: cva(
    "flex min-h-11 cursor-pointer items-center justify-center rounded-xl border px-1.5 py-2 text-xs transition-all",
    {
      variants: {
        state: {
          idle: "border-line bg-surface",
          lane: "border-gold/60 surface-tint-gold/12",
          hit: "border-gold surface-tint-gold/30 shadow-sm",
        },
      },
      defaultVariants: { state: "idle" },
    }
  ),
  footer: cva("grid grid-cols-1 gap-3 sm:grid-cols-[2fr_1fr]"),
  listing: cva("overflow-x-auto text-xs sm:text-sm"),
  count: cva("flex flex-col justify-center rounded-2xl bg-elevated px-4 py-3 text-sm font-semibold"),
};
