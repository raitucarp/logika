import { cva } from "class-variance-authority";

export const richMath = {
  /** Inline pill around a backtick literal or a highlighted math run. */
  code: cva("rounded-md border border-line bg-elevated/88 px-1.5 py-0.5 font-mono-code text-ink", {
    variants: {
      kind: { literal: "text-[max(0.9em,12px)]", math: "text-[max(0.91em,12px)]" },
      wrap: { none: "", nowrap: "whitespace-nowrap", anywhere: "whitespace-normal [overflow-wrap:anywhere]" },
    },
    defaultVariants: { kind: "math", wrap: "none" },
  }),
  /** Syntax-highlight colours for math tokens. */
  token: cva("", {
    variants: {
      tone: {
        operator: "text-rose-700 dark:text-rose-300",
        number: "text-emerald-800 dark:text-emerald-300",
        bracket: "text-amber-800 dark:text-amber-300",
        symbol: "text-violet-800 dark:text-purple-300",
        variable: "italic text-cyan-800 dark:text-teal-300",
        index: "text-cyan-800 dark:text-teal-300",
        plain: "text-ink dark:text-slate-200",
      },
      weight: { normal: "", semibold: "font-semibold", bold: "font-bold" },
      script: { none: "", sub: "text-[0.72em]", sup: "text-[0.75em]", star: "text-[0.8em]" },
    },
    defaultVariants: { weight: "semibold", script: "none" },
  }),
};
