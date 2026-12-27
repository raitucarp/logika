import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { includes } from "lodash-es";
import { chapterAnchorOf, chapterSlugOfAnchor, glossaryEntryPathOf } from "./glossary-addresses";

const HASH_SIGN_LENGTH = 1;
const HASH_CHANGE = "hashchange";
const SCROLL_TO_TOP_OF_DECK: ScrollIntoViewOptions = { block: "start" };

interface GlossaryHashTargets {
  readonly entryIds: readonly string[];
  readonly chapterSlugs: readonly string[];
  readonly openDeck: (chapterSlug: string) => void;
}

const readAnchor = () => decodeURIComponent(window.location.hash.slice(HASH_SIGN_LENGTH));

/**
 * Follows the address's anchor once the page is ready and whenever it changes. An old link to an entry
 * (`/kamus/#himpunan`) moves on to that entry's own page; a link to a chapter (`/kamus/#bab-himpunan`) opens its
 * deck and brings it into view.
 */
export function useGlossaryHash({ entryIds, chapterSlugs, openDeck }: GlossaryHashTargets) {
  const router = useRouter();
  useEffect(followAnchor, [entryIds, chapterSlugs, openDeck, router]);

  function followAnchor() {
    const bringDeckIntoView = (chapterSlug: string) => {
      const deck = document.getElementById(chapterAnchorOf(chapterSlug));
      deck?.scrollIntoView(SCROLL_TO_TOP_OF_DECK);
    };
    const respondToAnchor = () => {
      const anchor = readAnchor();
      if (includes(entryIds, anchor)) {
        router.replace(glossaryEntryPathOf(anchor));
        return;
      }
      const chapterSlug = chapterSlugOfAnchor(anchor);
      if (!chapterSlug || !includes(chapterSlugs, chapterSlug)) return;
      openDeck(chapterSlug);
      const bringThisDeckIntoView = () => bringDeckIntoView(chapterSlug);
      requestAnimationFrame(bringThisDeckIntoView);
    };
    const firstFrame = requestAnimationFrame(respondToAnchor);
    window.addEventListener(HASH_CHANGE, respondToAnchor);
    const stopFollowing = () => {
      cancelAnimationFrame(firstFrame);
      window.removeEventListener(HASH_CHANGE, respondToAnchor);
    };
    return stopFollowing;
  }
}
