import { cva } from "class-variance-authority";

export const skillTreeView = {
  header: cva("flex flex-wrap items-start justify-between gap-4"),
  titleRow: cva("mb-1 flex items-center gap-2.5"),
  modeSwitch: cva("inline-flex rounded-full border border-line bg-canvas p-1 text-xs font-semibold"),
  modeOption: cva("cursor-pointer rounded-full px-3.5 py-1.5 transition-colors", {
    variants: {
      active: { true: "bg-primary text-white", false: "bg-transparent text-ink-soft" },
    },
    defaultVariants: { active: false },
  }),
  backup: cva("flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center"),
  importLabel: cva(
    "inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
  ),
};
