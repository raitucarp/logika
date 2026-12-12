import { cva } from "class-variance-authority";

export const treeToolbar = {
  bar: cva(
    "absolute top-4 z-20 rounded-2xl border border-line bg-surface/90 shadow-sm backdrop-blur-md",
    {
      variants: {
        side: {
          left: "pointer-events-none left-4 px-4 py-2.5",
          right: "right-4 flex items-center gap-1 p-1.5",
        },
      },
      defaultVariants: { side: "left" },
    }
  ),
  eyebrow: cva("text-[10px] font-bold uppercase tracking-[0.18em] text-primary"),
  stats: cva("mt-0.5 flex items-center gap-1.5 text-xs text-ink-soft"),
  count: cva("font-bold text-secondary"),
  iconButton: cva(
    "flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl hover:opacity-80"
  ),
  zoomLabel: cva("min-w-[44px] px-1.5 text-center font-mono-code text-[11px] font-semibold"),
};
