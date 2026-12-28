import { cva } from "class-variance-authority";
import { eyebrow, heading } from "@/components/ui/recipes";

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

/** On a phone the compact card lies down: a small picture on the left, the words beside it. */
const compact = (classes: string) => ({ compact: { true: classes, false: "" } });
const NOT_COMPACT = { compact: false };

/** One topic card; the tight mode trims media and padding so many fit in a row, the compact one stacks on phones. */
export const topicCard = {
  root: cva("group flex flex-col", {
    variants: compact("max-sm:flex-row max-sm:rounded-2xl"),
    defaultVariants: NOT_COMPACT,
  }),
  media: cva("relative h-48 overflow-hidden sm:h-40", {
    variants: {
      ...layout("", "", "", "lg:h-28"),
      ...compact("max-sm:h-auto max-sm:min-h-28 max-sm:w-28 max-sm:shrink-0"),
    },
    defaultVariants: NOT_COMPACT,
  }),
  tag: cva("absolute bottom-3 left-4 right-4 truncate text-xs", {
    variants: compact("max-sm:hidden"),
    defaultVariants: NOT_COMPACT,
  }),
  kicker: cva(eyebrow({ layout: "text", tone: "secondary", size: "xs", className: "mb-1 truncate sm:hidden" })),
  body: cva("flex flex-1 flex-col justify-between gap-4 p-5", {
    variants: { ...layout("", "", "", "lg:gap-3 lg:p-4"), ...compact("max-sm:min-w-0 max-sm:gap-2 max-sm:p-3.5") },
    defaultVariants: NOT_COMPACT,
  }),
  title: cva("font-display text-xl font-bold leading-snug sm:text-lg", {
    variants: { ...layout("", "", "", "lg:text-base"), ...compact("max-sm:line-clamp-2 max-sm:text-base") },
    defaultVariants: NOT_COMPACT,
  }),
  term: cva("mt-1 font-display text-sm italic leading-snug text-ink-muted", {
    variants: compact("max-sm:line-clamp-1 max-sm:text-xs"),
    defaultVariants: NOT_COMPACT,
  }),
  summary: cva("mt-2.5 line-clamp-4 text-sm leading-relaxed text-ink-secondary", {
    variants: { ...layout("", "", "", "lg:line-clamp-2"), ...compact("max-sm:hidden") },
    defaultVariants: NOT_COMPACT,
  }),
  footer: cva("flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-line pt-3", {
    variants: compact("max-sm:border-t-0 max-sm:pt-0"),
    defaultVariants: NOT_COMPACT,
  }),
  callToAction: cva(
    "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-primary/10 px-3.5 py-2 text-xs font-semibold text-primary ring-1 ring-primary/20 transition-colors group-hover:bg-primary group-hover:text-on-accent group-hover:ring-primary",
    { variants: compact("max-sm:hidden"), defaultVariants: NOT_COMPACT }
  ),
  points: cva("inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-gold"),
};
