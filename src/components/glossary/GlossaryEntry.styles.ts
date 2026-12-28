import { cva } from "class-variance-authority";
import { heading, text } from "@/components/ui/recipes";

/** At night the brown ink would sink into the dark card, so a thin paper-coloured halo traces it, slightly dimmed. */
const INK_HALO =
  "dark:[filter:brightness(0.92)_drop-shadow(0_0_1px_rgba(246,240,228,0.55))_drop-shadow(0_0_6px_rgba(246,240,228,0.12))]";

/**
 * An entry's own page. On a phone everything stacks, the specimen card first; from tablets on the specimen stands
 * beside the text, and on wide screens it stays in view while the text scrolls.
 */
export const glossaryEntry = {
  layout: cva("grid gap-6 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:items-start md:gap-8 lg:gap-12"),
  specimenColumn: cva("xl:sticky xl:top-24"),
  specimen: cva(
    "paper-card relative flex flex-col items-center gap-3 rounded-3xl px-5 pb-7 pt-12 text-center sm:px-8 sm:pt-14"
  ),
  kind: cva(
    "absolute left-4 top-4 rounded-full border border-line-strong px-3 py-1 text-[0.6875rem] font-semibold uppercase tracking-widest text-ink-soft"
  ),
  picture: cva(["size-44 sm:size-56 lg:size-64", INK_HALO]),
  /** The formula sizes itself to this width (see `formula/GlossaryFormula.styles.ts`). */
  symbol: cva("w-full max-w-full overflow-x-clip py-2"),
  /** The name and its English counterpart stay together, apart from the reading below them. */
  title: cva("flex flex-col gap-1"),
  name: cva(heading({ level: "section", className: "leading-tight text-ink" })),
  english: cva(text({ tone: "muted", leading: "none", className: "italic" })),
  reading: cva("text-base text-ink-soft"),
  readingWords: cva("font-semibold text-ink"),
  details: cva("flex min-w-0 flex-col gap-5"),
  block: cva("space-y-3 rounded-2xl border border-line bg-surface p-5 shadow-sm sm:p-6"),
  blockHeading: cva("font-display text-xl font-bold text-ink"),
  meaning: cva("block text-base leading-relaxed text-ink sm:text-lg [&_code]:whitespace-nowrap"),
};

/**
 * The two ways in besides the meaning: a picture from daily life, and a short story. Each has its own tint and icon,
 * so they read as two different kinds of help.
 */
export const glossaryStory = {
  panel: cva("space-y-3 rounded-2xl border p-5 sm:p-6", {
    variants: {
      tone: {
        comparison: "border-gold/40 bg-gold/8",
        story: "border-primary/25 bg-primary/5",
      },
    },
  }),
  heading: cva("flex items-center gap-3 font-display text-xl font-bold text-ink"),
  icon: cva("h-5 w-5"),
  text: cva("block text-[0.9375rem] leading-7 text-ink-soft sm:text-base sm:leading-7"),
};

/** Related cards in a grid: two columns from the narrowest phone, three on wide screens; nothing scrolls sideways. */
export const glossaryRelated = {
  section: cva("space-y-4"),
  heading: cva("font-display text-2xl font-bold text-ink"),
  list: cva("grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3"),
  item: cva("min-w-0"),
};

/** The previous and next entries in the glossary, as two large buttons. */
export const glossarySiblings = {
  row: cva("grid gap-3 sm:grid-cols-2"),
  link: cva(
    [
      "group/sibling flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 shadow-sm transition-colors sm:p-5",
      "hover:border-line-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
    ],
    {
      variants: {
        direction: {
          previous: "",
          next: "flex-row-reverse text-right sm:col-start-2",
        },
      },
    }
  ),
  icon: cva("h-5 w-5 shrink-0 text-primary"),
  words: cva("flex min-w-0 flex-1 flex-col"),
  label: cva("text-xs font-semibold uppercase tracking-widest text-ink-muted"),
  name: cva("truncate font-display text-lg font-bold text-ink group-hover/sibling:text-primary"),
  hint: cva("hidden text-center text-xs text-ink-muted md:block"),
};
