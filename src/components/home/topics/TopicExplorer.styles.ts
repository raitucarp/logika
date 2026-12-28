import { cva } from "class-variance-authority";
import { heading } from "@/components/ui/recipes";

const layout = (ringkas: string, standar: string, penuh: string, rapat: string) => ({
  layout: { ringkas, standar, penuh, rapat },
});

/** The home page's topic shelf. Phones and tablets always get the standard flow; the width
 * modes only take effect from laptop size up, where there is room to choose. */
export const topics = {
  section: cva("mx-auto w-full px-4 py-16 sm:px-6", {
    variants: layout(
      "lg:max-w-5xl",
      "max-w-7xl",
      "max-w-7xl lg:max-w-none lg:px-10",
      "max-w-7xl lg:max-w-none lg:px-8"
    ),
  }),
  header: cva("mb-6 flex flex-wrap items-end justify-between gap-4"),
  eyebrow: cva(
    "flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs font-bold uppercase tracking-wider text-secondary"
  ),
  allLink: cva("inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline underline-offset-4"),
  grid: cva("grid grid-cols-1 gap-5 sm:grid-cols-2", {
    variants: layout(
      "lg:grid-cols-3",
      "lg:grid-cols-3 xl:grid-cols-4",
      "lg:grid-cols-[repeat(auto-fill,minmax(17rem,1fr))]",
      "lg:grid-cols-[repeat(auto-fill,minmax(13.5rem,1fr))] lg:gap-3"
    ),
  }),
  empty: cva("rounded-3xl border border-dashed border-line-strong bg-canvas/60 px-6 py-12 text-center"),
  emptyTitle: cva(heading({ level: "xl" })),
  emptyBody: cva("mx-auto mt-2 max-w-xl text-sm text-ink-secondary"),
  emptyAction: cva("mt-5 inline-flex text-sm font-semibold text-primary underline underline-offset-4"),
};

/** One topic card; the tight mode trims media and padding so many fit in a row. */
export const topicCard = {
  root: cva("group flex flex-col"),
  media: cva("relative h-48 overflow-hidden sm:h-40", { variants: layout("", "", "", "lg:h-28") }),
  tag: cva("absolute bottom-3 left-4 right-4 truncate text-xs"),
  body: cva("flex flex-1 flex-col justify-between gap-4 p-5", { variants: layout("", "", "", "lg:gap-3 lg:p-4") }),
  title: cva("font-display text-xl font-bold leading-snug sm:text-lg", {
    variants: layout("", "", "", "lg:text-base"),
  }),
  term: cva("mt-1 font-display text-sm italic leading-snug text-ink-muted"),
  summary: cva("mt-2.5 line-clamp-4 text-sm leading-relaxed text-ink-secondary", {
    variants: layout("", "", "", "lg:line-clamp-2"),
  }),
  footer: cva("flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-line pt-3"),
  callToAction: cva(
    "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-primary/10 px-3.5 py-2 text-xs font-semibold text-primary ring-1 ring-primary/20 transition-colors group-hover:bg-primary group-hover:text-on-accent group-hover:ring-primary"
  ),
  points: cva("inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-gold"),
};
