import { cva } from "class-variance-authority";

export const siteFooter = {
  root: cva("mt-16 border-t border-line bg-surface py-12"),
  grid: cva("grid grid-cols-1 gap-8 text-sm md:grid-cols-3"),
  columnHeading: cva("mb-3 text-xs font-semibold uppercase tracking-wider text-ink-muted"),
  links: cva("space-y-2 text-ink-soft"),
  accentLink: cva("text-primary", {
    variants: {
      kind: { nav: "font-medium hover:underline", inline: "font-semibold underline" },
    },
    defaultVariants: { kind: "nav" },
  }),
};
