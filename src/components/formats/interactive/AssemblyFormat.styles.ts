import { cva } from "class-variance-authority";
import { flexBox, iconStyle, text } from "@/components/ui/recipes";

export const assembly = {
  headerRow: cva(flexBox({ wrap: true, align: "start", justify: "between", gap: "4" })),
  assembleAll: cva("cursor-pointer rounded-full bg-secondary px-4 py-1.5 text-xs font-semibold text-on-accent"),
  partCode: cva(text({ tone: "primary", size: "sm", leading: "none", weight: "bold", className: "font-mono-code" })),
  /** `paper-card` is unlayered CSS, so the done border needs `!` to win. */
  step: cva("paper-card cursor-pointer rounded-3xl p-5 transition-all sm:p-6", {
    variants: { done: { true: "border-secondary!", false: "" } },
    defaultVariants: { done: false },
  }),
  stepBody: cva("flex flex-col items-start gap-5 sm:flex-row"),
  checkIcon: cva(iconStyle({ size: "5", shrink: true }), {
    variants: { done: { true: "text-secondary", false: "text-ink-muted" } },
    defaultVariants: { done: false },
  }),
  formula: cva("inline-block rounded-xl bg-canvas px-4 py-1.5"),
  tip: cva("text-xs font-medium text-gold"),
  diagramFrame: cva(
    "flex h-28 w-full shrink-0 items-center justify-center rounded-2xl border-[1.5px] border-line-strong bg-canvas p-2.5 sm:w-36"
  ),
};
