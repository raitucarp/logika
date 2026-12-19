import { cva } from "class-variance-authority";

/** KaTeX wrapper; `.katex-syntax` (globals.css) applies the palette token colours, `inherit` keeps the colour around it. */
export const mathTex = cva("", {
  variants: {
    tone: {
      syntax: "katex-syntax",
      inherit: "",
    },
    display: {
      true: "my-2 overflow-x-auto py-1 text-center",
      false: "inline-block align-baseline",
    },
  },
  defaultVariants: { tone: "syntax", display: false },
});

export type MathTone = "syntax" | "inherit";

/** On a filled button or tile the syntax colours disappear, so the formula takes the button's own text colour. */
export const mathToneOn = (isFilled: boolean): MathTone => (isFilled ? "inherit" : "syntax");
