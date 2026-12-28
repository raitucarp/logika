import { startsWith } from "lodash-es";
import { SITE_ROUTES } from "@/data/routes";

/**
 * Chapter and part anchors carry a prefix, because many chapters share their slug with an entry (the chapter
 * "himpunan" introduces the entry "himpunan"), and a bare entry id in the hash sends the reader to its own page.
 */
const CHAPTER_ANCHOR_PREFIX = "bab-";
const PART_ANCHOR_PREFIX = "tahap-";
const CHAPTER_CARDS_PREFIX = "kartu-bab-";

/** The anchor of a chapter's deck on the glossary page. */
export const chapterAnchorOf = (chapterSlug: string) => `${CHAPTER_ANCHOR_PREFIX}${chapterSlug}`;

/** The chapter slug an anchor points at, or nothing when it is not a chapter anchor. */
export const chapterSlugOfAnchor = (anchor: string) =>
  startsWith(anchor, CHAPTER_ANCHOR_PREFIX) ? anchor.slice(CHAPTER_ANCHOR_PREFIX.length) : undefined;

/** Whether an anchor points at a part (a stage of the book), which the page reaches without help. */
export const isPartAnchor = (anchor: string) => startsWith(anchor, PART_ANCHOR_PREFIX);

/** The anchor of a part (a stage of the book) on the glossary page. */
export const partAnchorOf = (partSlug: string) => `${PART_ANCHOR_PREFIX}${partSlug}`;

/** The id of the list a deck deals its cards into, which its button controls. */
export const chapterCardsIdOf = (chapterSlug: string) => `${CHAPTER_CARDS_PREFIX}${chapterSlug}`;

/** A chapter's deck, from another page. */
export const chapterPathOf = (chapterSlug: string) => `${SITE_ROUTES.glossary}#${chapterAnchorOf(chapterSlug)}`;

/** Every deck's cards, written by `src/app/kamus/kartu.json/route.ts` when the site is built. */
export const GLOSSARY_CARDS_PATH = `${SITE_ROUTES.glossary}kartu.json`;

/** The page of one entry. */
export const glossaryEntryPathOf = (entryId: string) => `${SITE_ROUTES.glossary}${entryId}/`;
