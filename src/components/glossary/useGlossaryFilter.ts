import { useDeferredValue, useMemo, useState } from "react";
import { sumBy, trim, split, includes, every, filter, map } from "lodash-es";
import { foldText } from "@/lib/fold-text";
import type { GlossaryCardData, GlossaryGroup } from "./glossaryData";

export const ENTRY_KINDS = ["semua", "simbol", "istilah"] as const;
export type EntryKind = (typeof ENTRY_KINDS)[number];

const ALL_KINDS: EntryKind = "semua";
const NO_QUERY = "";
const WHITESPACE = /\s+/;

/** Keeps the entries of the chosen kind that hold every searched word, and the chapters that still have any. */
export function filterGroups(groups: readonly GlossaryGroup[], query: string, kind: EntryKind): GlossaryGroup[] {
  const searchedWords = split(foldText(trim(query)), WHITESPACE);
  const isOfKind = ({ entry }: GlossaryCardData) => kind === ALL_KINDS || entry.kind === kind;
  const hasEveryWord = ({ haystack }: GlossaryCardData) => {
    const isInHaystack = (word: string) => includes(haystack, word);
    return every(searchedWords, isInHaystack);
  };
  const withShownCards = (group: GlossaryGroup): GlossaryGroup => {
    const cards = filter(filter(group.cards, isOfKind), hasEveryWord);
    return { ...group, cards };
  };
  const isLengthAboveZero = ({ cards }: GlossaryGroup) => cards.length > 0;
  return filter(map(groups, withShownCards), isLengthAboveZero);
}

/** What the reader searched for and the entries that leaves. */
export function useGlossaryFilter(groups: readonly GlossaryGroup[]) {
  const [query, setQuery] = useState(NO_QUERY);
  const [kind, setKind] = useState<EntryKind>(ALL_KINDS);
  const deferredQuery = useDeferredValue(query);
  const shownGroups = useMemo(() => filterGroups(groups, deferredQuery, kind), [groups, deferredQuery, kind]);
  const readLength = ({ cards }: GlossaryGroup) => cards.length;
  const count = sumBy(shownGroups, readLength);
  const isSearching = trim(deferredQuery) !== NO_QUERY;
  return { query, setQuery, kind, setKind, shownGroups, count, isSearching };
}
