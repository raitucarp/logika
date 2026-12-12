import { cva } from "class-variance-authority";

export const tupleCube = {
  controls: cva("flex flex-wrap items-center gap-x-6 gap-y-3"),
  controlGroup: cva("flex items-center gap-2"),
  inspect: cva("grid grid-cols-1 gap-3 sm:grid-cols-3"),
  inspectValue: cva("mt-1.5 overflow-x-auto text-sm sm:text-base", {
    variants: { word: { true: "font-mono-code text-2xl font-bold text-primary", false: "" } },
    defaultVariants: { word: false },
  }),
  ladder: cva("space-y-2.5"),
  ladderRow: cva("flex flex-wrap items-center gap-1.5"),
  ladderLength: cva("w-20 shrink-0 text-[11px] font-semibold uppercase tracking-wider text-ink-muted"),
  word: cva("cursor-pointer rounded-lg border px-2.5 py-1 font-mono-code text-xs font-bold transition-all", {
    variants: {
      active: { true: "border-primary bg-primary text-white", false: "border-line bg-surface text-ink" },
      empty: { true: "cursor-default italic", false: "" },
    },
    defaultVariants: { active: false, empty: false },
  }),
  more: cva("text-xs italic text-ink-muted"),
};
