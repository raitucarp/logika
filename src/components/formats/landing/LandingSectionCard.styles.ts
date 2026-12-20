import { cva } from "class-variance-authority";

export const landingSection = {
  grid: cva("grid grid-cols-1 items-center gap-6", {
    variants: { withImage: { true: "lg:grid-cols-12", false: "" } },
  }),
  copy: cva("space-y-3", {
    variants: {
      withImage: { true: "lg:col-span-7", false: "" },
      reversed: { true: "", false: "" },
    },
    compoundVariants: [{ withImage: true, reversed: true, className: "lg:order-2" }],
  }),
  figureColumn: cva("lg:col-span-5", {
    variants: { reversed: { true: "lg:order-1", false: "" } },
  }),
  analogyLabel: cva("mr-1.5 text-[10px] uppercase tracking-wider text-gold"),
  figure: cva("paper-inset overflow-hidden rounded-2xl p-1.5"),
  caption: cva("text-center text-[11px] text-ink-muted", {
    variants: { place: { formula: "mt-0.5", figure: "mt-1.5 px-2 pb-1" } },
    defaultVariants: { place: "figure" },
  }),
};
