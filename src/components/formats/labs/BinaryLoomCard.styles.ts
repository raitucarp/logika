import { cva } from "class-variance-authority";

export const binaryLoom = {
  button: cva("cursor-pointer rounded-xl py-2.5", {
    variants: {
      tone: {
        primary: "bg-primary px-5 text-sm font-bold text-on-accent",
        secondary: "bg-secondary px-5 text-sm font-bold text-on-accent",
        ghost: "inline-flex items-center gap-1.5 border border-line bg-canvas px-4 text-xs font-semibold",
      },
    },
    defaultVariants: { tone: "ghost" },
  }),
  display: cva(
    "flex flex-col items-start justify-between gap-4 rounded-2xl border border-line bg-canvas p-5 sm:flex-row sm:items-center"
  ),
  bits: cva("mt-1 font-mono-code text-2xl font-bold text-primary sm:text-3xl"),
  length: cva("rounded-xl bg-elevated px-4 py-2.5 text-sm font-semibold"),
};
