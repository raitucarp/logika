import { filter, map, uniq, words } from "lodash-es";
import { getLiveSections, getSectionUrl } from "@/data/catalog";
import type { SectionNode } from "@/data/catalog/types";
import type { PageHint } from "@/components/errors/nearest-pages";

const SLUG_WORD = /[a-z0-9]+/g;
/** Words this short ("di", "ke") say nothing about which page was meant. */
const MIN_KEY_LENGTH = 3;

const isLengthAboveMinKeyLength = (slugWord: string) => slugWord.length >= MIN_KEY_LENGTH;

const hintOf = (section: SectionNode): PageHint => {
  const { shortTitle, title, slug, chapterSlug } = section;
  const slugWords = uniq(words(`${slug} ${chapterSlug}`, SLUG_WORD));
  const href = getSectionUrl(section);
  const keys = filter(slugWords, isLengthAboveMinKeyLength);
  return { title: shortTitle || title, href, keys };
};

/** Every open topic, as the "not found" page matches a missing address against it. */
export const buildPageHints = (): PageHint[] => map(getLiveSections(), hintOf);
