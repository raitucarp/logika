/** Ranks the site's pages by how many words they share with an address that does not exist. */
import { countBy, filter, flatMap, intersection, map, orderBy, sumBy, take, toLower, uniq, words } from "lodash-es";

export interface PageHint {
  readonly title: string;
  readonly href: string;
  /** Slug words of the page and its chapter, matched against the words of the missing address. */
  readonly keys: readonly string[];
}

interface ScoredHint {
  readonly hint: PageHint;
  readonly score: number;
}

const MIN_TOKEN_LENGTH = 3;
const MAX_SUGGESTIONS = 3;
const ADDRESS_WORD = /[a-z0-9]+/g;

const isLengthAboveMinTokenLength = ({ length }: string) => length >= MIN_TOKEN_LENGTH;

const tokensOf = (path: string) => {
  const addressWords = words(toLower(path), ADDRESS_WORD);
  return filter(uniq(addressWords), isLengthAboveMinTokenLength);
};

const readKeys = ({ keys }: PageHint) => keys;
const isScoreAboveZero = ({ score }: ScoredHint) => score > 0;
const readHint = ({ hint }: ScoredHint) => hint;

/**
 * Up to three pages sharing the most words with the missing address, each shared word weighted by how rare it
 * is among all pages (a word every page has, such as "himpunan", says little).
 */
export const nearest = (path: string, hints: readonly PageHint[]): PageHint[] => {
  const tokens = tokensOf(path);
  const pagesPerWord = countBy(flatMap(hints, readKeys));
  const rarityOf = (sharedWord: string) => 1 / pagesPerWord[sharedWord];
  const scoreOf = (hint: PageHint): ScoredHint => {
    const sharedWords = intersection(tokens, hint.keys);
    return { hint, score: sumBy(sharedWords, rarityOf) };
  };
  const matchingHints = filter(map(hints, scoreOf), isScoreAboveZero);
  const rankedHints = orderBy(matchingHints, ["score"], ["desc"]);
  return map(take(rankedHints, MAX_SUGGESTIONS), readHint);
};
