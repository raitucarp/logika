import { cva } from "class-variance-authority";

/** SVG paint for orbit rings and edges; lit edges use the sector accent attribute. */
export const treeLayer = {
  orbit: cva("stroke-line-strong"),
  edge: cva("", {
    variants: { lit: { true: "", false: "stroke-line-strong" } },
    defaultVariants: { lit: false },
  }),
};
