import { filter, head, join, keyBy, map, mapValues, memoize } from "lodash-es";
import { normalizeInlineLatex } from "@/components/math/latex-normalizer";
import type { GlossaryEntry } from "@/data/glossary";
import { foldText } from "@/lib/fold-text";
import { plainMeaning } from "./glossary-plain-meaning";
import type { GlossaryCardData, GlossaryGroup, GlossaryPart } from "./glossaryData";

/**
 * A card as the glossary sends it to the browser: the entry and only what its deck shows about its topic. The topic's
 * summary and address, and the text the search reads, stay behind; the search text is worked out in the browser, once
 * per entry, the first time the reader searches. The cards are not in the page itself but in a file of their own,
 * fetched the first time the reader searches, filters or opens a deck.
 */
export interface GlossaryDeckCard {
  readonly entry: GlossaryEntry;
  readonly topicTitle: string;
  /** The topic that introduces the entry is not published yet. */
  readonly isUpcoming: boolean;
}

/** One chapter's deck with all its cards. */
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

/** What the page itself holds of a deck: enough to draw it closed, before its cards are fetched. */
export interface GlossaryDeckSummary {
  readonly slug: string;
  readonly title: string;
  readonly number: number;
  readonly part: GlossaryPart;
  readonly entryCount: number;
  readonly upcomingCount: number;
  /** The first card, face up on the closed deck. */
  readonly cover?: GlossaryEntry;
}

/** A deck as the page draws it: its cover, and its cards once they are fetched. */
export interface GlossaryDeckView extends GlossaryDeckSummary {
  readonly cards?: readonly GlossaryDeckCard[];
}

/** Every deck's cards by chapter slug: the file the browser fetches. */
export type GlossaryDeckCardsBySlug = Readonly<Record<string, readonly GlossaryDeckCard[]>>;

const readIsUpcoming = ({ isUpcoming }: GlossaryDeckCard) => isUpcoming;

/** A deck's cover and counts, worked out from the cards it holds. */
export const deckSummaryOf = ({ slug, title, number, part, cards }: GlossaryDeckGroup): GlossaryDeckSummary => {
  const entryCount = cards.length;
  const upcomingCount = filter(cards, readIsUpcoming).length;
  const cover = head(cards)?.entry;
  return { slug, title, number, part, entryCount, upcomingCount, cover };
};

/** A deck with the cards it holds, and the cover and counts those cards give it. */
export const deckViewOf = (group: GlossaryDeckGroup): GlossaryDeckView => {
  const { cards } = group;
  return { ...deckSummaryOf(group), cards };
};

const readGroupSlug = ({ slug }: GlossaryDeckGroup) => slug;
const readGroupCards = ({ cards }: GlossaryDeckGroup) => cards;

/** Every deck's cards by chapter slug. */
export const deckCardsBySlugOf = (groups: readonly GlossaryDeckGroup[]): GlossaryDeckCardsBySlug =>
  mapValues(keyBy(groups, readGroupSlug), readGroupCards);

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
