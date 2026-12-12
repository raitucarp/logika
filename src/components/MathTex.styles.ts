import { cva } from "class-variance-authority";

/** KaTeX wrapper; `.katex-syntax` (globals.css) applies the palette token colours. */
export const mathTex = cva("katex-syntax", {
  variants: {
    display: {
      true: "my-2 overflow-x-auto py-1 text-center",
      false: "inline-block align-baseline",
    },
  },
  defaultVariants: { display: false },
});
