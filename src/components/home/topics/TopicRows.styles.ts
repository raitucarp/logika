import { cva } from "class-variance-authority";
import { eyebrow } from "@/components/ui/recipes";

/** "Semua Bab Terbit" as one shelf per chapter, each sliding sideways. On phones the track runs to the
 * screen's edges so the next card peeks in; from laptop size up the arrows appear on hover. */
export const topicRows = {
  list: cva("flex flex-col gap-10"),
  row: cva("group/row"),
  trackWrap: cva("relative"),
  head: cva("mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1"),
  titleWrap: cva("flex flex-wrap items-baseline gap-x-3 gap-y-0.5"),
  title: cva("font-display text-xl font-bold leading-snug sm:text-2xl"),
  meta: cva(eyebrow({ layout: "text", tone: "muted", size: "kicker" })),
  seeAll: cva("text-sm font-semibold text-primary underline-offset-4 hover:underline"),
  track: cva(
    "-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-3 pt-1 sm:-mx-6 sm:scroll-px-6 sm:px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
    { variants: { tight: { true: "lg:gap-3", false: "" } } }
  ),
  item: cva("flex shrink-0 snap-start [&>*]:w-full", {
    variants: {
      layout: {
        ringkas: "w-[80%] sm:w-72",
        standar: "w-[80%] sm:w-72",
        penuh: "w-[80%] sm:w-72 lg:w-80",
        rapat: "w-[80%] sm:w-64 lg:w-56",
      },
    },
  }),
  arrow: cva(
    "absolute top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-line-strong bg-canvas/90 text-ink shadow-lg backdrop-blur transition-opacity hover:bg-canvas focus-visible:opacity-100 disabled:pointer-events-none disabled:opacity-0 lg:flex lg:opacity-0 lg:group-hover/row:enabled:opacity-100",
    { variants: { side: { left: "-left-3", right: "-right-3" } } }
  ),
};
