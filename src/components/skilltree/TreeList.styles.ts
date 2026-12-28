import { cva } from "class-variance-authority";
import { flexBox, heading } from "@/components/ui/recipes";

/** A quiet sentence under a title, two lines at most, so a phone list stays easy to scan. */
const abilityLine = cva("mt-0.5 line-clamp-2 text-xs leading-snug text-ink-muted");

export const treeList = {
  root: cva("space-y-6"),
  part: cva("space-y-2"),
  partHeader: cva("flex items-baseline justify-between gap-3 border-b border-line pb-1.5"),
  partName: cva(heading({ level: "lg" })),
  // What the whole part lets the reader do, quiet under its title.
  partAbility: abilityLine,
  partMeta: cva("shrink-0 text-xs font-semibold text-ink-muted"),
  rows: cva("space-y-1.5"),
  row: cva("w-full rounded-xl px-3 py-2 text-left transition-opacity", {
    variants: { dimmed: { true: "opacity-35", false: "" }, optional: { true: "border-dotted", false: "" } },
    defaultVariants: { dimmed: false, optional: false },
  }),
  rowHead: cva(flexBox({ justify: "between" })),
  rowName: cva("text-sm font-bold leading-snug"),
  rowSkills: cva("mt-0.5 text-[11px] font-semibold text-gold"),
  rowAbility: abilityLine,
  needs: cva("mt-1 flex flex-wrap gap-1"),
  need: cva("rounded-full px-2 py-px text-[10px] font-semibold", {
    variants: { met: { true: "bg-secondary/14 text-secondary", false: "bg-primary/12 text-primary" } },
    defaultVariants: { met: false },
  }),
  detail: cva("rounded-xl border border-line bg-surface p-4"),
};
