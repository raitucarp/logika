import { cva } from "class-variance-authority";

export const stageChrome = {
  frame: cva(
    "relative w-full overflow-hidden rounded-3xl border border-line-strong bg-[radial-gradient(ellipse_76%_68%_at_50%_45%,color-mix(in_srgb,var(--accent-gold)_16%,var(--bg-surface))_0%,var(--bg-canvas)_78%)]"
  ),
  toolbar: cva("flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface/84 px-4 py-3"),
  title: cva("flex items-center gap-2 text-xs font-bold tracking-wide text-primary"),
  counter: cva("rounded-full border border-line bg-canvas px-2.5 py-0.5 text-[11px] text-secondary"),
  toolButton: cva(
    "inline-flex cursor-pointer items-center gap-1 rounded-full border border-line px-3 py-1 text-[11px] font-semibold",
    {
      variants: { active: { true: "bg-secondary text-on-accent", false: "bg-canvas text-ink-soft" } },
      defaultVariants: { active: false },
    }
  ),
  mount: cva("h-[420px] w-full"),
  snapBanner: cva(
    "pointer-events-none absolute left-1/2 top-4 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-secondary px-4 py-1.5 text-xs font-bold text-on-accent shadow-lg"
  ),
  hud: cva(
    "pointer-events-none absolute bottom-3 left-3 right-3 flex items-center gap-2 rounded-2xl border bg-surface/88 px-3.5 py-2 text-xs text-ink backdrop-blur-md sm:right-auto",
    {
      variants: { holding: { true: "border-gold", false: "border-line" } },
      defaultVariants: { holding: false },
    }
  ),
};
