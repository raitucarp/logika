import { cva } from "class-variance-authority";
import { heading } from "@/components/ui/recipes";

export const about = {
  hero: cva("almanac-hero-mesh grid grid-cols-1 items-center gap-8 lg:grid-cols-12"),
  badge: cva(
    "inline-flex items-center gap-1.5 rounded-full bg-primary/14 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-primary"
  ),
  title: cva(heading({ level: "display", className: "leading-[1.1]" })),
  heroImage: cva("art-adaptive h-52 w-full rounded-xl object-cover sm:h-56"),
  credit: cva("grid grid-cols-1 items-center gap-6 md:grid-cols-2"),
  creditBadge: cva("inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-secondary"),
  ctas: cva("flex flex-wrap gap-3 md:justify-end"),
  callToAction: cva("inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold", {
    variants: {
      tone: {
        secondary: "bg-secondary text-on-accent",
        outline: "border border-line-strong bg-surface",
      },
    },
    defaultVariants: { tone: "secondary" },
  }),
  externalLink: cva("font-medium underline"),
};
