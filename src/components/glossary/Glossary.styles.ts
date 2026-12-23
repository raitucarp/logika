import { cva } from "class-variance-authority";

export const glossary = {
  toolbar: cva("mb-6 flex flex-wrap items-center gap-3"),
  search: cva(
    "flex h-11 w-full min-w-0 items-center gap-2 rounded-full border border-line bg-surface px-4 shadow-sm transition-colors focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/20 sm:w-auto sm:max-w-md sm:flex-1"
  ),
  input: cva(
    "min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-ink-muted sm:text-sm [&::-webkit-search-cancel-button]:hidden"
  ),
  searchIcon: cva("h-4 w-4 shrink-0 text-ink-muted"),
  clear: cva(
    "rounded-full p-1.5 text-ink-muted transition-colors hover:bg-black/5 hover:text-ink dark:hover:bg-white/10"
  ),
  kinds: cva("inline-flex items-center gap-0.5 rounded-full border border-line bg-surface p-1 shadow-sm"),
  kind: cva("rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors", {
    variants: {
      chosen: {
        true: "bg-secondary text-on-accent shadow-sm",
        false: "text-ink-soft hover:bg-black/5 dark:hover:bg-white/5",
      },
    },
  }),
  count: cva("text-sm text-ink-muted"),
  jumps: cva("mb-10 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm"),
  jump: cva("font-semibold text-primary underline underline-offset-4"),
  groups: cva("space-y-12"),
  group: cva("scroll-mt-24"),
  groupTitle: cva("mb-5 font-display text-2xl font-bold sm:text-3xl"),
  grid: cva("grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"),
  empty: cva(
    "rounded-3xl border border-dashed border-line-strong bg-canvas/60 px-6 py-12 text-center text-sm text-ink-soft"
  ),
};

/** One entry: the symbol on its own line, then its name, reading, meaning and topic. */
export const glossaryCard = {
  root: cva("paper-card flex scroll-mt-24 flex-col gap-3 rounded-2xl p-5 target:ring-2 target:ring-primary"),
  /** Holds the picture in its own flow, so the text wraps beside it and the topic line stays below. */
  body: cva("flow-root space-y-3"),
  /**
   * A small paper card pinned in the corner: the text flows around it, never under it. The shadow follows the torn
   * edge, and at night the paper is dimmed a little so it reads as pasted on, not as a light.
   */
  picture: cva(
    "float-right mb-1 ml-3 size-24 drop-shadow-[0_6px_6px_rgba(24,28,38,0.22)] sm:size-26 dark:brightness-90 dark:drop-shadow-[0_8px_10px_rgba(0,0,0,0.7)]",
    { variants: { tilt: { left: "-rotate-2", right: "rotate-[1.5deg]" } } }
  ),
  symbol: cva("overflow-x-auto py-1 text-2xl leading-none"),
  name: cva("font-display text-lg font-bold leading-snug"),
  english: cva("mt-0.5 block font-sans text-xs font-normal italic text-ink-muted"),
  reading: cva("text-sm text-ink-soft"),
  readingWords: cva("font-semibold text-ink"),
  /** Formulas here are short, so each stays on one line. */
  meaning: cva("text-sm leading-relaxed text-ink-soft [&_code]:whitespace-nowrap"),
  topic: cva("mt-auto border-t border-line pt-3 text-xs text-ink-muted"),
  topicLink: cva("font-semibold text-primary underline underline-offset-4"),
};
