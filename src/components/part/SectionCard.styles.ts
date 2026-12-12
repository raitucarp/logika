import { cva } from "class-variance-authority";

export const sectionCard = {
  root: cva("flex flex-col overflow-hidden rounded-2xl", {
    variants: {
      locked: {
        true: "border border-dashed border-line-strong bg-canvas opacity-65",
        false: "paper-card paper-card-interactive group",
      },
    },
    defaultVariants: { locked: false },
  }),
  media: cva("relative overflow-hidden", {
    variants: { locked: { true: "h-32", false: "h-40" } },
    defaultVariants: { locked: false },
  }),
  image: cva("h-full w-full object-cover", {
    variants: { locked: { true: "grayscale opacity-55", false: "art-adaptive" } },
    defaultVariants: { locked: false },
  }),
  lockedOverlay: cva(
    "absolute inset-0 flex items-end justify-between bg-gradient-to-t from-black/70 via-black/30 to-transparent p-3"
  ),
  questTag: cva("absolute bottom-2.5 left-3 px-2.5"),
  body: cva("flex flex-1 flex-col justify-between", {
    variants: { locked: { true: "gap-2 p-4", false: "gap-3 p-4" } },
    defaultVariants: { locked: false },
  }),
  summary: cva("text-xs", {
    variants: {
      locked: {
        true: "mt-1 line-clamp-2 text-ink-muted",
        false: "mt-1.5 line-clamp-3 leading-relaxed text-ink-soft",
      },
    },
    defaultVariants: { locked: false },
  }),
};
