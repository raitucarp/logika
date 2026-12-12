import { cva } from "class-variance-authority";

/** SVG paint for the central medallion (geometry stays in JSX attributes). */
export const medallion = {
  disc: cva("fill-surface stroke-gold"),
  dashedRing: cva("stroke-line-strong"),
  portraitRing: cva("stroke-primary"),
  tick: cva("", {
    variants: { major: { true: "fill-gold", false: "fill-line-strong" } },
    defaultVariants: { major: false },
  }),
  plate: cva("fill-surface stroke-line-strong"),
  label: cva("fill-ink"),
};
