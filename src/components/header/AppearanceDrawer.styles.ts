import { cva } from "class-variance-authority";
import { eyebrow } from "@/components/ui/recipes";

export const appearanceDrawer = {
  label: cva(eyebrow({ layout: "text", tone: "muted", size: "kicker" })),
  options: cva("mt-2 grid gap-2", {
    variants: { columns: { 1: "grid-cols-1", 2: "grid-cols-2", 3: "grid-cols-3" } },
    defaultVariants: { columns: 1 },
  }),
  /** Selectable preset button; `layout` picks the per-section arrangement. */
  option: cva("cursor-pointer rounded-xl border", {
    variants: {
      active: {
        true: "border-primary bg-primary/12",
        false: "border-line bg-canvas",
      },
      layout: {
        mode: "flex items-center justify-center gap-2 py-2.5 text-sm font-medium transition-all",
        palette: "flex items-center justify-between px-3.5 py-2.5 text-left text-sm transition-all",
        font: "flex items-center justify-between px-3.5 py-2.5 text-left transition-all",
        scale: "py-2 text-xs font-medium",
      },
    },
    defaultVariants: { active: false },
  }),
  swatch: cva("h-4 w-4 rounded-full border border-black/20"),
  hint: cva("text-ink-muted", {
    variants: { size: { xs: "text-[11px]", sm: "text-xs" } },
    defaultVariants: { size: "xs" },
  }),
};
