import { cva } from "class-variance-authority";

export const glossary = {
  toolbar: cva("mb-4 flex flex-wrap items-center gap-3"),
  /** The whole box shows focus: a solid accent border, since a half-strength one was only 2.2:1 on the paper. */
  search: cva(
    "flex h-11 w-full min-w-0 items-center gap-2 rounded-full border border-line bg-surface px-4 shadow-sm transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/40 sm:w-auto sm:max-w-md sm:flex-1"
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
  /**
   * The stages of the book, always in reach under the site header, and never a row to scroll sideways: on a phone
   * each stage is an equal cell with its number, from tablets on a chip with its full name, wrapping when needed.
   */
  parts: cva([
    "sticky top-[61px] z-30 -mx-4 mb-8 grid auto-cols-fr grid-flow-col gap-1.5 border-b border-line bg-canvas/90 px-4 py-2",
    "backdrop-blur-md sm:-mx-6 sm:flex sm:flex-wrap sm:gap-2 sm:px-6 sm:py-2.5",
  ]),
  partChip: cva([
    "relative flex min-w-0 flex-col items-center rounded-xl border border-line bg-surface px-1 py-1 text-ink-soft shadow-sm",
    "transition-colors hover:border-line-strong hover:text-ink focus-visible:outline-none focus-visible:ring-2",
    "focus-visible:ring-primary/40 sm:flex-row sm:gap-1 sm:rounded-full sm:px-3 sm:py-1.5",
  ]),
  partChipStage: cva("text-[0.625rem] font-semibold uppercase tracking-wider text-ink-muted sm:text-xs sm:normal-case"),
  partChipNumber: cva(
    "font-display text-base font-bold leading-tight text-ink sm:text-xs sm:font-semibold sm:text-ink-muted"
  ),
  partChipTitle: cva("hidden text-xs font-semibold sm:inline"),
  stages: cva("space-y-14"),
  stage: cva("scroll-mt-32 space-y-5"),
  stageTitle: cva("flex flex-wrap items-baseline gap-x-3 gap-y-1 font-display text-2xl font-bold sm:text-3xl"),
  stageNumber: cva("font-sans text-xs font-semibold uppercase tracking-widest text-primary"),
  decks: cva("grid grid-cols-1 items-start gap-4 sm:grid-cols-2 lg:grid-cols-3"),
  empty: cva(
    "rounded-3xl border border-dashed border-line-strong bg-canvas/60 px-6 py-12 text-center text-sm text-ink-soft"
  ),
};

/**
 * One entry, folded down to what fits on a small card: its picture, symbol, name and the start of its meaning. The
 * whole card is one link to the entry's own page. Every part keeps a fixed height, so cards in a grid line up.
 */
export const glossaryCard = {
  root: cva([
    "paper-card group/card @container/card relative flex h-full flex-col gap-1.5 rounded-2xl p-3 transition sm:p-4",
    "hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
    "motion-reduce:transition-none motion-reduce:hover:translate-y-0",
  ]),
  /**
   * The picture sits straight on the card and grows with the card's own width, so a wide desktop card shows it large.
   * At night the brown ink would sink into the dark card, so a thin paper-coloured halo traces it, slightly dimmed.
   */
  picture: cva([
    "absolute right-2.5 top-2.5 size-12 @min-[11rem]/card:size-14 @min-[15rem]/card:size-20 @min-[18rem]/card:size-24",
    "dark:[filter:brightness(0.92)_drop-shadow(0_0_1px_rgba(246,240,228,0.55))_drop-shadow(0_0_6px_rgba(246,240,228,0.12))]",
  ]),
  /** The formula sizes itself to the space left of the picture (see `formula/GlossaryFormula.styles.ts`). */
  face: cva([
    "flex h-12 items-center overflow-hidden pr-14 leading-none",
    "@min-[11rem]/card:h-14 @min-[11rem]/card:pr-16 @min-[15rem]/card:h-20 @min-[15rem]/card:pr-24",
    "@min-[18rem]/card:h-24 @min-[18rem]/card:pr-28",
  ]),
  termBadge: cva(
    "rounded-full border border-dashed border-line-strong px-2 py-0.5 font-sans text-[0.6875rem] font-semibold text-ink-soft"
  ),
  /** Room for a two-line name and its English line, so every card's meaning starts at the same height. */
  title: cva("flex min-h-14 flex-col"),
  name: cva("line-clamp-2 font-display text-sm font-bold leading-5 text-ink group-hover/card:text-primary"),
  english: cva("line-clamp-1 text-xs leading-4 italic text-ink-muted"),
  /** Formulas here are short, so each stays on one line. */
  meaning: cva("line-clamp-2 min-h-8 text-xs leading-4 text-ink-soft [&_code]:whitespace-nowrap"),
};

/**
 * The topic line on an entry's page. Hovering or focusing the topic raises a preview above the line, as wide as the
 * line, so it never runs off a narrow screen; the preview only describes, so the pointer passes through it.
 */
export const glossaryTopic = {
  /** The whole line answers the pointer, so the gap between two wrapped lines of a long title does not hide the preview. */
  line: cva("group/topic relative border-t border-line pt-3 text-sm leading-relaxed text-ink-soft"),
  link: cva("font-semibold text-primary underline underline-offset-4"),
  /** Not a link yet: dashed, muted, and no pointer, but still reachable by keyboard to read its preview. */
  pending: cva(
    "cursor-help font-semibold text-ink-soft underline decoration-dashed underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
  ),
  preview: cva([
    "pointer-events-none invisible absolute inset-x-0 bottom-full z-20 mb-2 flex translate-y-1 flex-col gap-1 rounded-xl border border-line bg-surface p-3 opacity-0 shadow-lg transition duration-150",
    "group-hover/topic:visible group-hover/topic:translate-y-0 group-hover/topic:opacity-100",
    "group-focus-within/topic:visible group-focus-within/topic:translate-y-0 group-focus-within/topic:opacity-100",
  ]),
  chapter: cva("text-[0.6875rem] font-semibold uppercase tracking-wide text-ink-muted"),
  title: cva("font-display text-sm font-bold leading-snug text-ink"),
  summary: cva("line-clamp-3 text-xs leading-relaxed text-ink-soft"),
  badge: cva(
    "w-fit rounded-full border border-dashed border-line-strong px-2.5 py-0.5 text-[0.6875rem] font-semibold text-ink-soft"
  ),
  hint: cva("text-[0.6875rem] text-ink-muted"),
};
