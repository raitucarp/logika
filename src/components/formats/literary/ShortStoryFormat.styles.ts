import { cva } from "class-variance-authority";

export const shortStory = {
  bar: cva("sticky top-[61px] z-30 border-b border-line bg-canvas/90 backdrop-blur-md"),
  barInner: cva("flex flex-wrap items-center justify-between gap-2 py-2 text-[11px]"),
  status: cva("flex items-center gap-2 font-medium text-ink-soft"),
  select: cva("cursor-pointer rounded-lg border border-line-strong bg-surface px-2 py-1 text-[11px] font-medium"),
  scaleGroup: cva("inline-flex overflow-hidden rounded-lg border border-line-strong"),
  scale: cva("cursor-pointer px-2 py-1 text-[11px] font-bold", {
    variants: { active: { true: "bg-primary text-on-accent", false: "bg-surface text-ink" } },
    defaultVariants: { active: false },
  }),
  progress: cva("h-full bg-primary transition-all duration-150"),
  backdrop: cva("pointer-events-none fixed inset-0 -z-10 bg-cover bg-center opacity-[0.06] dark:opacity-[0.04]"),
  header: cva("border-b border-line pb-10 text-center"),
  badge: cva(
    "inline-flex items-center gap-1.5 rounded-full bg-elevated px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-primary"
  ),
  subtitle: cva("mt-3 font-literary text-lg italic text-ink-soft"),
  setting: cva("mx-auto mt-4 max-w-md text-xs tracking-wide text-ink-muted"),
  prose: cva("story-prose-group mt-10 space-y-5 font-literary text-lg leading-[1.92] sm:text-[1.15rem]"),
  para: cva("story-para", { variants: { dropcap: { true: "literary-dropcap", false: "" } } }),
  quote: cva("mt-4 px-4 text-center font-display text-lg italic text-primary"),
  caption: cva("mt-1.5 text-center font-sans text-xs text-ink-muted"),
};
