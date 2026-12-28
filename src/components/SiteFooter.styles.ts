import { cva } from "class-variance-authority";
import { flexBox } from "@/components/ui/recipes";

export const siteFooter = {
  root: cva("mt-16 border-t border-line bg-surface pb-12 text-sm"),
  grid: cva("grid grid-cols-1 gap-x-10 gap-y-8 border-t border-line pt-10 sm:grid-cols-2 lg:grid-cols-3"),
  columnHeading: cva("mb-3 text-xs font-semibold uppercase tracking-wider text-ink-muted"),
  links: cva("space-y-2 text-ink-soft"),
  support: cva(flexBox({ gap: "4" })),
  credit: cva("border-t border-line pt-6 text-xs leading-relaxed text-ink-muted"),
  accentLink: cva("text-primary", {
    variants: {
      kind: { nav: "font-medium hover:underline", inline: "font-semibold underline" },
    },
    defaultVariants: { kind: "nav" },
  }),
};
