import { useDeferredValue, useMemo, useState } from "react";
import { sumBy, trim, split, includes, every, filter, map } from "lodash-es";
import { foldText } from "@/lib/fold-text";
import {
  deckViewOf,
  searchTextOf,
  type GlossaryDeckCard,
  type GlossaryDeckCardsBySlug,
  type GlossaryDeckGroup,
  type GlossaryDeckSummary,
  type GlossaryDeckView,
} from "./glossary-deck-data";

export const ENTRY_KINDS = ["semua", "simbol", "istilah"] as const;
export type EntryKind = (typeof ENTRY_KINDS)[number];

const ALL_KINDS: EntryKind = "semua";
const NO_QUERY = "";
const WHITESPACE = /\s+/;
const NO_CARDS: readonly GlossaryDeckCard[] = [];

/** Keeps the entries of the chosen kind that hold every searched word, and the chapters that still have any. */
export function filterGroups(
  groups: readonly GlossaryDeckGroup[],
  query: string,
  kind: EntryKind
): GlossaryDeckGroup[] {
  const searchedWords = split(foldText(trim(query)), WHITESPACE);
  const isOfKind = ({ entry }: GlossaryDeckCard) => kind === ALL_KINDS || entry.kind === kind;
  const hasEveryWord = (card: GlossaryDeckCard) => {
    const searchText = searchTextOf(card);
    const isInHaystack = (word: string) => includes(searchText, word);
    return every(searchedWords, isInHaystack);
  };
  const withShownCards = (group: GlossaryDeckGroup): GlossaryDeckGroup => {
    const cards = filter(filter(group.cards, isOfKind), hasEveryWord);
    return { ...group, cards };
  };
  const isLengthAboveZero = ({ cards }: GlossaryDeckGroup) => cards.length > 0;
  return filter(map(groups, withShownCards), isLengthAboveZero);
}

/**
 * The decks to show. Before the cards are fetched every deck shows its summary, whatever was searched; once they are,
 * the decks hold only the cards that match, with the cover and counts those cards give them.
 */
export function shownDecksOf(
  summaries: readonly GlossaryDeckSummary[],
  cardsBySlug: GlossaryDeckCardsBySlug | undefined,
  query: string,
  kind: EntryKind
): readonly GlossaryDeckView[] {
  if (!cardsBySlug) return summaries;
  const withCards = ({ slug, title, number, part }: GlossaryDeckSummary): GlossaryDeckGroup => {
    const cards = cardsBySlug[slug] ?? NO_CARDS;
    return { slug, title, number, part, cards };
  };
  return map(filterGroups(map(summaries, withCards), query, kind), deckViewOf);
}

const readEntryCount = ({ entryCount }: GlossaryDeckView) => entryCount;

/** What the reader searched for and the entries that leaves; a search only counts once the cards are there. */
export function useGlossaryFilter(
  summaries: readonly GlossaryDeckSummary[],
  cardsBySlug: GlossaryDeckCardsBySlug | undefined
) {
  const [query, setQuery] = useState(NO_QUERY);
  const [kind, setKind] = useState<EntryKind>(ALL_KINDS);
  const deferredQuery = useDeferredValue(query);
  const shownGroups = useMemo(
    () => shownDecksOf(summaries, cardsBySlug, deferredQuery, kind),
    [summaries, cardsBySlug, deferredQuery, kind]
  );
  const count = sumBy(shownGroups, readEntryCount);
  const hasCards = cardsBySlug !== undefined;
  const isSearching = hasCards && trim(deferredQuery) !== NO_QUERY;
  return { query, setQuery, kind, setKind, shownGroups, count, isSearching };
}
