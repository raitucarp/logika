import { cva } from "class-variance-authority";
import { heading } from "@/components/ui/recipes";

export const chapterConstellation = {
  root: cva("paper-inset space-y-3 rounded-3xl p-5 sm:p-6"),
  heading: cva(heading({ level: "2xl" })),
  lead: cva("text-sm text-ink-soft"),
  sky: cva("h-auto w-full rounded-2xl bg-[#121826] text-[#f6f0e4]"),
  line: cva("stroke-[#f6f0e4]/35"),
  halo: cva("fill-[#e0a63a]/25"),
  star: cva("transition-opacity", {
    variants: { complete: { true: "fill-[#e0a63a]", false: "fill-[#f6f0e4]" } },
    defaultVariants: { complete: false },
  }),
  name: cva("fill-[#f6f0e4] text-[13px] font-semibold"),
  link: cva("rounded-full outline-offset-2 focus-visible:outline-2 focus-visible:outline-[#e0a63a]"),
};
