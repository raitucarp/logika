import { cva } from "class-variance-authority";

export const breadcrumbs = {
  trail: cva("flex flex-wrap items-center gap-x-1.5 gap-y-1 text-ink-muted", {
    variants: { look: { page: "text-xs", bar: "" } },
    defaultVariants: { look: "page" },
  }),
  step: cva("flex min-w-0 items-center gap-1.5"),
  separator: cva("h-3 w-3 shrink-0 opacity-60"),
  link: cva("inline-flex items-center gap-1 hover:text-primary hover:underline"),
  /** On phones the home step is its icon alone; its name stays for screen readers. */
  homeName: cva("max-sm:sr-only"),
  /** Long titles wrap instead of running off a phone screen. */
  current: cva("min-w-0 font-semibold [overflow-wrap:anywhere]", {
    variants: { look: { page: "text-ink", bar: "text-primary" } },
    defaultVariants: { look: "page" },
  }),
};
