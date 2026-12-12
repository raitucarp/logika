import { cva } from "class-variance-authority";

export const skillCanvas = {
  root: cva(
    [
      "relative select-none overflow-hidden rounded-3xl border border-line-strong transition-all",
      "bg-[radial-gradient(circle_at_50%_48%,color-mix(in_srgb,var(--accent-gold)_10%,var(--bg-surface))_0%,var(--bg-canvas)_68%,color-mix(in_srgb,var(--accent-secondary)_8%,var(--bg-canvas))_100%)]",
    ],
    {
      variants: {
        expanded: { true: "h-[82vh] min-h-[620px]", false: "h-[580px] sm:h-[660px]" },
        dragging: { true: "cursor-grabbing", false: "cursor-grab" },
      },
      defaultVariants: { expanded: false, dragging: false },
    }
  ),
  dots: cva(
    "pointer-events-none absolute inset-0 bg-[radial-gradient(var(--border-strong)_1px,transparent_1px)] bg-size-[28px_28px] opacity-35"
  ),
  svg: cva("h-full w-full overflow-visible"),
};
