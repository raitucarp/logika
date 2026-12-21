import { cva } from "class-variance-authority";

export const routeIcon = cva("shrink-0", {
  variants: {
    tone: { primary: "text-primary", secondary: "text-secondary", gold: "text-gold", muted: "text-ink-muted" },
    size: { small: "h-3.5 w-3.5", medium: "h-4 w-4", large: "h-5 w-5" },
  },
  defaultVariants: { size: "medium" },
});
