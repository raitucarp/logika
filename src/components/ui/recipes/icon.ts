import { cva } from "class-variance-authority";

/** Size, colour and flex behaviour of an inline icon. */
export const iconStyle = cva("", {
  variants: {
    size: { "3.5": "h-3.5 w-3.5", "4": "h-4 w-4", "5": "h-5 w-5" },
    tone: {
      inherit: "",
      primary: "text-primary",
      gold: "text-gold",
      muted: "text-ink-muted",
      amber: "text-amber-300",
    },
    /** Keeps the icon from being squeezed by the text beside it. */
    shrink: { true: "shrink-0", false: "" },
  },
  defaultVariants: { size: "4", tone: "inherit", shrink: false },
});
