import { cva } from "class-variance-authority";

export const labChallenge = {
  option: cva("w-full cursor-pointer rounded-2xl border-[1.5px] p-4 text-left text-sm transition-all", {
    variants: {
      selected: { true: "", false: "border-line bg-canvas" },
      ok: { true: "", false: "" },
    },
    compoundVariants: [
      { selected: true, ok: true, className: "border-secondary surface-tint-secondary/16" },
      { selected: true, ok: false, className: "border-primary surface-tint-primary/16" },
    ],
    defaultVariants: { selected: false, ok: false },
  }),
  success: cva("flex items-start gap-2.5 rounded-2xl bg-secondary/12 p-4 text-sm text-secondary"),
};
