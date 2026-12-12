import { cva } from "class-variance-authority";

export const subsetsPower = {
  subset: cva(
    "flex flex-col items-center gap-1 rounded-xl border-[1.5px] px-3 py-2.5 text-center font-mono-code text-xs font-semibold",
    {
      variants: {
        /** Border colour by subset size (0–4 members). */
        size: {
          0: "border-ink-muted",
          1: "border-secondary",
          2: "border-gold",
          3: "border-primary",
          4: "border-[#a855f7]",
        },
        fresh: {
          true: "canvas-tint-primary/10",
          false: "bg-canvas",
        },
      },
      defaultVariants: { size: 0, fresh: false },
    }
  ),
  meta: cva("font-sans text-[10px] font-normal text-ink-muted"),
};
