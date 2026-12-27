import { join, map, memoize } from "lodash-es";
import { normalizeInlineLatex } from "@/components/math/latex-normalizer";
import type { GlossaryEntry } from "@/data/glossary";
import { foldText } from "@/lib/fold-text";
import { plainMeaning } from "./glossary-plain-meaning";
import type { GlossaryCardData, GlossaryGroup, GlossaryPart } from "./glossaryData";

/**
 * A card as the glossary page sends it to the browser: the entry and only what its deck shows about its topic. The
 * topic's summary and address, and the text the search reads, stay behind; the search text is worked out in the
 * browser, once per entry, the first time the reader searches.
 */
export interface GlossaryDeckCard {
  readonly entry: GlossaryEntry;
  readonly topicTitle: string;
  /** The topic that introduces the entry is not published yet. */
  readonly isUpcoming: boolean;
}

/** One chapter's deck, as the glossary page sends it to the browser. */
export interface GlossaryDeckGroup {
  readonly slug: string;
  readonly title: string;
  readonly number: number;
  readonly part: GlossaryPart;
  readonly cards: readonly GlossaryDeckCard[];
}

const deckCardOf = ({ entry, topic: { title: topicTitle, href } }: GlossaryCardData): GlossaryDeckCard => {
  const isUpcoming = !href;
  return { entry, topicTitle, isUpcoming };
};

const deckGroupOf = (group: GlossaryGroup): GlossaryDeckGroup => {
  const { slug, title, number, part } = group;
  const cards = map(group.cards, deckCardOf);
  return { slug, title, number, part, cards };
};

/** The glossary's chapters with only what their decks show. */
export const deckGroupsOf = (groups: readonly GlossaryGroup[]) => map(groups, deckGroupOf);

const symbolWords = (entry: GlossaryEntry) =>
  entry.kind === "simbol" ? [normalizeInlineLatex(entry.tex), entry.reading] : [];

const computeSearchText = ({ entry, topicTitle }: GlossaryDeckCard) => {
  const { name, english } = entry;
  const searchableText = join([name, english, plainMeaning(entry), topicTitle, ...symbolWords(entry)], " ");
  return foldText(searchableText);
};

const readCardId = ({ entry }: GlossaryDeckCard) => entry.id;

/** Lower-cased, accent-free text the search matches against. */
export const searchTextOf = memoize(computeSearchText, readCardId);
