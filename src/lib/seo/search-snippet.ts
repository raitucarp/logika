/**
 * Search results show about 60 characters of a title and about 155 of a description, and cut the rest mid-word.
 * These helpers keep the words people search for inside what is shown.
 */
import { find, minBy, replace, truncate } from "lodash-es";
import siteCopy from "@/data/copy/site.json";

const TITLE_CHARACTER_LIMIT = 60;
const DESCRIPTION_CHARACTER_LIMIT = 155;
const TITLE_PLACEHOLDER = "%s";
const ELLIPSIS = "…";
const WORD_SEPARATOR = " ";
/** Punctuation left hanging at the cut reads as a typo once the ellipsis follows it. */
const TRAILING_BREAK = /[\s,;:.!?]+$/;

/** The " · Logika" the title template adds counts against the limit too. */
const TEMPLATE_LENGTH = replace(siteCopy.titleTemplate, TITLE_PLACEHOLDER, "").length;
const HEADLINE_CHARACTER_LIMIT = TITLE_CHARACTER_LIMIT - TEMPLATE_LENGTH;

const fitsSearchResults = (headline: string) => headline.length <= HEADLINE_CHARACTER_LIMIT;

const lengthOf = (headline: string) => headline.length;

/**
 * The preferred headline when it fits, otherwise the first alternative that does. When none fits, the shortest one
 * still beats a cut in the middle of the term.
 */
export function fittingTitle(preferred: string, alternatives: readonly string[]): string {
  const candidates = [preferred, ...alternatives];
  return find(candidates, fitsSearchResults) ?? minBy(candidates, lengthOf) ?? preferred;
}

/** Cuts a long description at a word boundary and marks the cut, so the snippet never ends mid-word. */
export function clampDescription(description: string): string {
  if (description.length <= DESCRIPTION_CHARACTER_LIMIT) return description;
  const length = DESCRIPTION_CHARACTER_LIMIT - ELLIPSIS.length;
  const cut = truncate(description, { length, separator: WORD_SEPARATOR, omission: "" });
  return `${replace(cut, TRAILING_BREAK, "")}${ELLIPSIS}`;
}
