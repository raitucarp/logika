import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { includes } from "lodash-es";
import { chapterAnchorOf, chapterSlugOfAnchor, glossaryEntryPathOf, isPartAnchor } from "./glossary-addresses";

const HASH_SIGN_LENGTH = 1;
const HASH_CHANGE = "hashchange";
const SCROLL_TO_TOP_OF_DECK: ScrollIntoViewOptions = { block: "start" };

interface GlossaryHashTargets {
  /** Every entry's id, once the cards are fetched. */
  readonly entryIds?: readonly string[];
  readonly chapterSlugs: readonly string[];
  readonly openDeck: (chapterSlug: string) => void;
  readonly requestCards: VoidFunction;
}

const readAnchor = () => decodeURIComponent(window.location.hash.slice(HASH_SIGN_LENGTH));

/** Responds to the anchor once the page is ready and whenever it changes, until the effect is cleaned up. */
function followAnchor(respondToAnchor: VoidFunction) {
  const firstFrame = requestAnimationFrame(respondToAnchor);
  window.addEventListener(HASH_CHANGE, respondToAnchor);
  const stopFollowing = () => {
    cancelAnimationFrame(firstFrame);
    window.removeEventListener(HASH_CHANGE, respondToAnchor);
  };
  return stopFollowing;
}

/**
 * Follows the address's anchor once the page is ready and whenever it changes. A link to a chapter
 * (`/kamus/#bab-himpunan`) opens its deck and brings it into view. An old link to an entry (`/kamus/#himpunan`) moves
 * on to that entry's own page, once the cards are fetched and show that the entry exists.
 */
export function useGlossaryHash({ entryIds, chapterSlugs, openDeck, requestCards }: GlossaryHashTargets) {
  const router = useRouter();
  useEffect(followChapterAnchor, [chapterSlugs, openDeck]);
  useEffect(followEntryAnchor, [entryIds, requestCards, router]);

  function followChapterAnchor() {
    const bringDeckIntoView = (chapterSlug: string) => {
      const deck = document.getElementById(chapterAnchorOf(chapterSlug));
      deck?.scrollIntoView(SCROLL_TO_TOP_OF_DECK);
    };
    const respondToAnchor = () => {
      const chapterSlug = chapterSlugOfAnchor(readAnchor());
      if (!chapterSlug || !includes(chapterSlugs, chapterSlug)) return;
      openDeck(chapterSlug);
      const bringThisDeckIntoView = () => bringDeckIntoView(chapterSlug);
      requestAnimationFrame(bringThisDeckIntoView);
    };
    return followAnchor(respondToAnchor);
  }

  function followEntryAnchor() {
    const respondToAnchor = () => {
      const anchor = readAnchor();
      const isEntryCandidate = anchor !== "" && !isPartAnchor(anchor) && chapterSlugOfAnchor(anchor) === undefined;
      if (!isEntryCandidate) return;
      if (!entryIds) {
        requestCards();
        return;
      }
      if (includes(entryIds, anchor)) router.replace(glossaryEntryPathOf(anchor));
    };
    return followAnchor(respondToAnchor);
  }
}
