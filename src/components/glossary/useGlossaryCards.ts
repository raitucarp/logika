import { useCallback, useRef, useState } from "react";
import { GLOSSARY_CARDS_PATH } from "./glossary-addresses";
import type { GlossaryDeckCardsBySlug } from "./glossary-deck-data";

const readCards = (response: Response): Promise<GlossaryDeckCardsBySlug> => response.json();

/**
 * Every deck's cards, fetched once, the first time the reader asks for them by searching, filtering or opening a deck.
 * Until then, and if the fetch fails, there are none; a failed fetch is tried again on the next request.
 */
export function useGlossaryCards() {
  const [cardsBySlug, setCardsBySlug] = useState<GlossaryDeckCardsBySlug>();
  const isRequested = useRef(false);

  /** Starts fetching the cards, unless that is already done or under way; it stays the same function. */
  const requestCards = useCallback(() => {
    if (isRequested.current) return;
    isRequested.current = true;
    const keepCards = (fetchedCards: GlossaryDeckCardsBySlug) => setCardsBySlug(fetchedCards);
    const allowRetry = () => {
      isRequested.current = false;
    };
    fetch(GLOSSARY_CARDS_PATH).then(readCards).then(keepCards).catch(allowRetry);
  }, []);

  return { cardsBySlug, requestCards };
}
