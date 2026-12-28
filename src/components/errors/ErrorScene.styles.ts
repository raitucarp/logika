import { cva } from "class-variance-authority";
import { eyebrow, flexBox, heading, text } from "@/components/ui/recipes";

export const errorScene = {
  main: cva("flex-1 py-10 sm:py-16"),
  grid: cva("grid items-center gap-10 lg:grid-cols-12 lg:gap-14"),
  copy: cva("space-y-6 lg:col-span-6"),
  // The status code is set large in the display face; its glyph slot (∅ for 404) carries the accent colour.
  code: cva("font-display text-[5.5rem] font-bold leading-none tracking-tight text-ink sm:text-[7.5rem]"),
  glyph: cva("text-primary"),
  formula: cva(
    "inline-flex max-w-full flex-wrap items-baseline gap-x-1.5 rounded-xl border border-line bg-elevated/70 px-3 py-1.5 font-mono-code text-xs text-ink-soft sm:text-sm"
  ),
  path: cva("break-all font-semibold text-primary"),
  title: cva(heading({ level: "section", className: "leading-tight text-ink" })),
  lead: cva("max-w-prose text-base leading-relaxed text-ink-soft"),
  actions: cva(flexBox({ wrap: true, align: "none", gap: "2.5" })),
  figure: cva("lg:col-span-6"),
  frame: cva(
    "overflow-hidden rounded-[28px] border border-line bg-surface p-2 shadow-[0_24px_60px_-34px_rgba(24,28,38,0.5)]"
  ),
  image: cva("aspect-[16/9] w-full rounded-[22px] object-cover"),
  // The "proof" reads like a numbered derivation: line numbers in the mono face, conclusion after ∴.
  proof: cva("rounded-2xl border border-line bg-surface/80 px-5 py-4"),
  proofHeading: cva(eyebrow({ layout: "text", tone: "muted", size: "sm" })),
  proofList: cva("mt-3 space-y-1.5 text-sm text-ink-soft"),
  proofLine: cva("grid grid-cols-[1.75rem_1fr] gap-1"),
  proofNumber: cva("font-mono-code text-xs leading-5 text-ink-muted"),
  conclusion: cva("mt-3 grid grid-cols-[1.75rem_1fr] gap-1 border-t border-line pt-3 text-sm font-semibold text-ink"),
  therefore: cva("font-mono-code text-primary"),
  digest: cva(text({ tone: "muted", size: "xs", leading: "none", className: "font-mono-code" })),
  suggest: cva("space-y-2"),
  suggestHeading: cva(eyebrow({ layout: "text", tone: "muted", size: "sm" })),
  suggestList: cva("flex flex-wrap gap-2"),
};
