import { cva } from "class-variance-authority";
import { eyebrow, fillTone } from "@/components/ui/recipes";

export const realmCard = {
  /** The slot is placed by the map; on phones it spans the bottom edge, from sm it is a corner card. */
  slot: cva("absolute inset-x-3 bottom-3 z-20 sm:inset-x-auto sm:bottom-5 sm:left-5 sm:w-[22rem]"),
  card: cva(
    "rounded-2xl border border-[#b58124]/45 bg-[#f8f2e4]/95 p-3 text-[#181c26] shadow-[0_14px_36px_rgba(24,28,38,0.26)] backdrop-blur-sm sm:p-4"
  ),
  icon: cva("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2", {
    variants: {
      live: {
        true: "border-[#f6f0e4] bg-primary text-on-accent shadow-sm",
        false: fillTone({ tone: "parchmentLocked" }),
      },
    },
    defaultVariants: { live: false },
  }),
  status: cva(eyebrow({ layout: "text", tone: "inherit", size: "label", weight: "bold" }), {
    variants: { live: { true: "text-primary", false: "text-[#7d7464]" } },
    defaultVariants: { live: false },
  }),
  name: cva("font-display text-lg font-bold leading-snug sm:text-xl"),
  subject: cva("text-[13px] font-medium text-[#3d3a33]"),
  track: cva("hidden h-1.5 w-full sm:block overflow-hidden rounded-full bg-[#e3d8c0]"),
  fill: cva("h-full rounded-full bg-linear-to-r from-[#b58124] to-primary"),
  meta: cva("mt-1 text-[12px] text-[#5b5346] sm:mt-1.5"),
  actions: cva("mt-2.5 flex flex-wrap items-center gap-2 sm:mt-3"),
  action: cva(
    "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] sm:px-3.5 sm:py-2 font-semibold transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b58124]",
    {
      variants: {
        tone: {
          primary: "bg-primary text-on-accent hover:scale-[1.03]",
          plain: "border border-[#cfc4ad] bg-[#fbf6ea] text-[#181c26] hover:bg-[#efe3c8]",
        },
      },
      defaultVariants: { tone: "plain" },
    }
  ),
};
