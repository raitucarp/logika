import { cva } from "class-variance-authority";

export const worldMap = {
  layout: cva("grid grid-cols-1 items-start gap-6 lg:grid-cols-12"),
  frame: cva("paper-card relative select-none overflow-hidden rounded-3xl lg:col-span-8"),
  toolbar: cva(
    "flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface px-5 py-3.5"
  ),
  toolButton: cva(
    "cursor-pointer rounded-lg border border-line p-1.5 hover:bg-black/5 dark:hover:bg-white/5"
  ),
  viewport: cva(
    "relative h-[460px] w-full overflow-hidden bg-elevated bg-[url('/images/site/world-map-parchment.webp')] bg-cover bg-center sm:h-[540px]",
    {
      variants: { dragging: { true: "cursor-grabbing", false: "cursor-grab" } },
      defaultVariants: { dragging: false },
    }
  ),
  tint: cva(
    "pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_22%_64%,rgba(200,90,50,0.12),color-mix(in_srgb,var(--bg-canvas)_54%,transparent))]"
  ),
  stage: cva("absolute inset-4 origin-center transition-transform duration-150 ease-out"),
  legend: cva(
    "absolute bottom-3 left-3 flex items-center gap-3 rounded-full border border-line bg-surface/90 px-3.5 py-1.5 text-[11px] backdrop-blur-md"
  ),
  legendItem: cva("flex items-center gap-1.5", {
    variants: { live: { true: "font-medium", false: "text-ink-muted" } },
    defaultVariants: { live: true },
  }),
  legendDot: cva("h-2.5 w-2.5 rounded-full", {
    variants: { live: { true: "bg-primary", false: "border border-line-strong" } },
    defaultVariants: { live: true },
  }),
};
