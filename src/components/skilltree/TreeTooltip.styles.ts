import { cva } from "class-variance-authority";
import { flexBox } from "@/components/ui/recipes";

/** A game-style hover card: gold-trimmed, dark glass, counter-scaled so it reads the same at any zoom. */
export const treeTooltip = {
  root: cva(
    "pointer-events-none absolute z-30 w-[260px] origin-top-left overflow-hidden rounded-xl border border-gold/60 bg-surface/95 shadow-[0_12px_32px_rgba(0,0,0,0.7),0_0_24px_color-mix(in_oklab,var(--accent-gold)_25%,transparent)]",
    {
      variants: {
        // Counter-scaled so it reads the same at any zoom; above the chapter, or below it near the top edge.
        below: {
          true: "[transform:scale(calc(1/var(--k)))_translate(-50%,0)]",
          false: "[transform:scale(calc(1/var(--k)))_translate(-50%,-100%)]",
        },
      },
      defaultVariants: { below: false },
    }
  ),
  header: cva(
    "flex flex-col gap-0.5 border-b border-gold/40 bg-[linear-gradient(180deg,color-mix(in_oklab,var(--accent-gold)_28%,var(--bg-elevated)),var(--bg-surface))] px-3.5 py-2.5 text-center"
  ),
  realm: cva("text-[10px] font-bold uppercase tracking-[0.2em] text-gold"),
  name: cva("font-display text-[17px] font-bold leading-tight text-ink"),
  // One quiet sentence under the title; two lines at most so the card keeps its size.
  ability: cva("line-clamp-2 text-[12px] leading-snug text-ink-muted"),
  original: cva("text-[11px] italic text-ink-muted"),
  body: cva("flex flex-col gap-1.5 px-3.5 py-2.5"),
  row: cva(flexBox({ justify: "between" })),
  text: cva("text-[12px] leading-snug text-ink-soft"),
  meta: cva("text-[11px] font-semibold text-secondary"),
  hint: cva("text-[10px] font-semibold uppercase tracking-wider text-ink-muted"),
};
