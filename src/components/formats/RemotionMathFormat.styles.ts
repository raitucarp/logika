import { cva } from "class-variance-authority";

export const remotionMath = {
  scene: cva("cursor-pointer rounded-2xl border-[1.5px] p-3.5 text-left transition-all hover:-translate-y-0.5", {
    variants: {
      active: {
        true: "border-primary bg-elevated",
        false: "border-line bg-canvas",
      },
    },
    defaultVariants: { active: false },
  }),
};
