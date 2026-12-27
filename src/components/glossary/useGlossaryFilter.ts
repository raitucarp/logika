import { useDeferredValue, useMemo, useState } from "react";
import { sumBy, trim, split, includes, every, filter, map } from "lodash-es";
import { foldText } from "@/lib/fold-text";
import { searchTextOf, type GlossaryDeckCard, type GlossaryDeckGroup } from "./glossary-deck-data";

export const ENTRY_KINDS = ["semua", "simbol", "istilah"] as const;
export type EntryKind = (typeof ENTRY_KINDS)[number];

const ALL_KINDS: EntryKind = "semua";
const NO_QUERY = "";
const WHITESPACE = /\s+/;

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

/** What the reader searched for and the entries that leaves. */
export function useGlossaryFilter(groups: readonly GlossaryDeckGroup[]) {
  const [query, setQuery] = useState(NO_QUERY);
  const [kind, setKind] = useState<EntryKind>(ALL_KINDS);
  const deferredQuery = useDeferredValue(query);
  const shownGroups = useMemo(() => filterGroups(groups, deferredQuery, kind), [groups, deferredQuery, kind]);
  const readLength = ({ cards }: GlossaryDeckGroup) => cards.length;
  const count = sumBy(shownGroups, readLength);
  const isSearching = trim(deferredQuery) !== NO_QUERY;
  return { query, setQuery, kind, setKind, shownGroups, count, isSearching };
}
