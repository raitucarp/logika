import { useCallback, useState } from "react";
import { includes, map, union, xor } from "lodash-es";
import type { GlossaryDeckGroup } from "./glossary-deck-data";

/**
 * Which decks are open. Browsing, every deck starts closed and opens on request. Searching, every deck with a match
 * opens by itself, and the reader may still close some; those closures are forgotten once the search changes.
 */
interface DeckState {
  readonly openSlugs: readonly string[];
  readonly closedWhileSearching: readonly string[];
}

const ALL_CLOSED: DeckState = { openSlugs: [], closedWhileSearching: [] };

const readSlug = ({ slug }: GlossaryDeckGroup) => slug;

/** What a deck needs from its owner: whether it is open, and a way to open or close it. */
export interface DeckControl {
  readonly isOpen: (chapterSlug: string) => boolean;
  readonly toggle: (chapterSlug: string) => void;
}

/** Opens and closes the chapters' decks, together or one at a time. */
export function useGlossaryDecks(shownGroups: readonly GlossaryDeckGroup[], isSearching: boolean) {
  const [deckState, setDeckState] = useState<DeckState>(ALL_CLOSED);
  const { openSlugs, closedWhileSearching } = deckState;

  const isOpen = (chapterSlug: string) =>
    isSearching ? !includes(closedWhileSearching, chapterSlug) : includes(openSlugs, chapterSlug);

  const toggle = (chapterSlug: string) => {
    const flipDeck = ({ openSlugs: currentOpen, closedWhileSearching: currentClosed }: DeckState): DeckState => {
      const flipped = [chapterSlug];
      const openSlugs = isSearching ? currentOpen : xor(currentOpen, flipped);
      const closedWhileSearching = isSearching ? xor(currentClosed, flipped) : currentClosed;
      return { openSlugs, closedWhileSearching };
    };
    setDeckState(flipDeck);
  };

  /** Opens one deck, as following a link to its chapter does; it stays the same function, so effects can rely on it. */
  const openDeck = useCallback((chapterSlug: string) => {
    const addDeck = ({ openSlugs: currentOpen }: DeckState): DeckState => {
      const openSlugs = union(currentOpen, [chapterSlug]);
      const closedWhileSearching: readonly string[] = [];
      return { openSlugs, closedWhileSearching };
    };
    setDeckState(addDeck);
  }, []);

  const openAll = () => {
    const openSlugs = map(shownGroups, readSlug);
    const closedWhileSearching: readonly string[] = [];
    setDeckState({ openSlugs, closedWhileSearching });
  };

  const closeAll = () => {
    const openSlugs: readonly string[] = [];
    const closedWhileSearching = map(shownGroups, readSlug);
    setDeckState({ openSlugs, closedWhileSearching });
  };

  /** A new search opens every deck with a match again. */
  const forgetSearchClosures = () => {
    const keepOpenDecks = ({ openSlugs }: DeckState): DeckState => {
      const closedWhileSearching: readonly string[] = [];
      return { openSlugs, closedWhileSearching };
    };
    setDeckState(keepOpenDecks);
  };

  const deckControl: DeckControl = { isOpen, toggle };
  return { deckControl, openDeck, openAll, closeAll, forgetSearchClosures };
}
