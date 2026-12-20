import { useDeferredValue, useMemo, useState } from "react";
import { sumBy } from "lodash-es";
import { foldText } from "@/lib/fold-text";
import type { GlossaryCardData, GlossaryGroup } from "./glossaryData";

export const ENTRY_KINDS = ["semua", "simbol", "istilah"] as const;
export type EntryKind = (typeof ENTRY_KINDS)[number];

const ALL_KINDS: EntryKind = "semua";
const NO_QUERY = "";
const WHITESPACE = /\s+/;

/** Keeps the entries of the chosen kind that hold every searched word, and the chapters that still have any. */
export function filterGroups(groups: readonly GlossaryGroup[], query: string, kind: EntryKind): GlossaryGroup[] {
  const searchedWords = foldText(query.trim()).split(WHITESPACE);
  const isOfKind = ({ entry }: GlossaryCardData) => kind === ALL_KINDS || entry.kind === kind;
  const hasEveryWord = ({ haystack }: GlossaryCardData) => {
    const isInHaystack = (word: string) => haystack.includes(word);
    return searchedWords.every(isInHaystack);
  };
  const withShownCards = (group: GlossaryGroup): GlossaryGroup => {
    const cards = group.cards.filter(isOfKind).filter(hasEveryWord);
    return { ...group, cards };
  };
  const isLengthAboveZero = ({ cards }: GlossaryGroup) => cards.length > 0;
  return groups.map(withShownCards).filter(isLengthAboveZero);
}

/** What the reader searched for and the entries that leaves. */
export function useGlossaryFilter(groups: readonly GlossaryGroup[]) {
  const [query, setQuery] = useState(NO_QUERY);
  const [kind, setKind] = useState<EntryKind>(ALL_KINDS);
  const deferredQuery = useDeferredValue(query);
  const shownGroups = useMemo(() => filterGroups(groups, deferredQuery, kind), [groups, deferredQuery, kind]);
  const readLength = ({ cards }: GlossaryGroup) => cards.length;
  const count = sumBy(shownGroups, readLength);
  return { query, setQuery, kind, setKind, shownGroups, count };
}
