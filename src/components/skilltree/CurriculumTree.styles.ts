import { cva } from "class-variance-authority";
import { flexBox } from "@/components/ui/recipes";

export const curriculumTree = {
  root: cva("space-y-5"),
  header: cva(flexBox({ wrap: true, align: "start", justify: "between", gap: "4" })),
  intro: cva("max-w-3xl space-y-1.5"),
  guide: cva("space-y-1 pt-0.5"),
  titleRow: cva("mb-1 flex items-center gap-2.5"),
  modeSwitch: cva("inline-flex rounded-full border border-line bg-canvas p-1 text-xs font-semibold"),
  modeOption: cva("cursor-pointer rounded-full px-3.5 py-1.5 transition-colors", {
    variants: {
      active: { true: "bg-primary text-on-accent", false: "bg-transparent text-ink-soft" },
    },
    defaultVariants: { active: false },
  }),
};
