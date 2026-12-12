import { cva } from "class-variance-authority";

export const poem = {
  layout: cva("grid grid-cols-1 items-start gap-10 md:grid-cols-12"),
  subtitle: cva("mt-2 font-literary text-base italic text-ink-muted"),
  stanzas: cva("space-y-8 pt-2 font-literary text-xl leading-[2.05]"),
  noteLabel: cva("mb-1.5 block text-xs uppercase tracking-wider text-ink"),
  aside: cva("md:sticky md:top-24 md:col-span-5"),
  vignette: cva(
    "pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_70%,transparent_35%,#0f131b_100%)] opacity-0 dark:opacity-35"
  ),
};
