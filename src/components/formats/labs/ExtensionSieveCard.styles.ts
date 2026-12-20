import { cva } from "class-variance-authority";

export const extensionSieve = {
  cell: cva("rounded-xl border-[1.5px] py-3 text-center font-mono-code font-bold", {
    variants: {
      pass: { true: "border-secondary surface-tint-secondary/22", false: "border-line bg-canvas" },
    },
    defaultVariants: { pass: false },
  }),
};
