import {
  countBy,
  filter,
  flatMap,
  fromPairs,
  get,
  join,
  map,
  max,
  memoize,
  min,
  orderBy,
  range,
  reduce,
  replace,
} from "lodash-es";
import { includes, reject, slice, some, sortBy, uniq, uniqBy, words } from "lodash-es";
import { GLOSSARY_ENTRIES, type GlossaryEntry } from "@/data/glossary";
import { foldText } from "@/lib/fold-text";
import { plainMeaning, type GlossaryCardData } from "./glossaryData";

/** Shorter names ("A", "ZF") would be found inside too many unrelated words. */
const SHORTEST_MENTIONED_NAME = 3;
/**
 * A name found in more than this share of all meanings is an everyday word ("dan", "tidak", "ada") or the subject of
 * the whole book ("himpunan", "formula"): finding it says little about how two entries relate.
 */
const COMMONEST_SHARE = 1 / 8;
/** Connectives read in the words every argument is written in ("jika dan hanya jika"): a meaning reasons with them. */
const WORDS_OF_REASONING_IDS: readonly string[] = ["jika-maka", "jika-dan-hanya-jika"];
export const NOT_FOUND = -1;
/** Names are matched as whole words, so text is read as its words, without punctuation or hyphens. */
const WORD = /[\p{L}\p{N}]+/gu;
const HYPHEN = /-/g;
const SPACE = " ";

const readCardId = ({ entry }: GlossaryCardData) => entry.id;

/** The words of a text, lower-cased and accent-free, joined by single spaces. */
const phraseOf = (text: string) => join(words(foldText(text), WORD), SPACE);

/** The ways a meaning may name an entry: its name, and its id read as words. */
const namePhrasesOf = ({ id, name }: GlossaryEntry): readonly string[] => {
  if (includes(WORDS_OF_REASONING_IDS, id)) return [];
  const isLongEnough = (phrase: string) => phrase.length >= SHORTEST_MENTIONED_NAME;
  return uniq(filter([phraseOf(name), phraseOf(replace(id, HYPHEN, SPACE))], isLongEnough));
};

const wordCountOf = (phrase: string) => words(phrase, WORD).length;
const longestPhraseOf = (entry: GlossaryEntry) => max(map(namePhrasesOf(entry), wordCountOf)) ?? 0;
/** No name is longer than this many words, so no longer run of words in a meaning needs looking up. */
const LONGEST_NAME_WORDS = max(map(GLOSSARY_ENTRIES, longestPhraseOf)) ?? 0;

const namePhrasesOfCard = ({ entry }: GlossaryCardData) => namePhrasesOf(entry);
const memoizedNamePhrases = memoize(namePhrasesOfCard, readCardId);

/** Every way any entry may be named, so only these runs of words in a meaning are worth keeping. */
const KNOWN_NAME_PHRASES: ReadonlySet<string> = new Set(flatMap(GLOSSARY_ENTRIES, namePhrasesOf));

type PhrasePositions = Readonly<Record<string, number>>;

/** A run of words in a meaning that is also some entry's name: where it starts, and how many words it spans. */
interface PhraseRun {
  readonly phrase: string;
  readonly start: number;
  readonly length: number;
}

const readPhrase = ({ phrase }: PhraseRun) => phrase;
const readStart = ({ start }: PhraseRun) => start;
const readLength = ({ length }: PhraseRun) => length;
const isKnownName = ({ phrase }: PhraseRun) => KNOWN_NAME_PHRASES.has(phrase);

/** Every run of words in the entry's meaning that names some entry, overlapping ones included. */
const nameRunsOf = ({ entry }: GlossaryCardData): readonly PhraseRun[] => {
  const meaningWords = words(foldText(plainMeaning(entry)), WORD);
  const runsStartingAt = (start: number) => {
    const runOfLength = (length: number): PhraseRun => {
      const phrase = join(slice(meaningWords, start, start + length), SPACE);
      return { phrase, start, length };
    };
    const longestRun = Math.min(LONGEST_NAME_WORDS, meaningWords.length - start);
    return map(range(1, longestRun + 1), runOfLength);
  };
  return filter(flatMap(range(meaningWords.length), runsStartingAt), isKnownName);
};

const memoizedNameRuns = memoize(nameRunsOf, readCardId);

const isOverlapping = (run: PhraseRun, other: PhraseRun) =>
  run.start < other.start + other.length && other.start < run.start + run.length;

const keepIfFree = (kept: readonly PhraseRun[], run: PhraseRun): readonly PhraseRun[] => {
  const overlapsRun = (keptRun: PhraseRun) => isOverlapping(run, keptRun);
  return some(kept, overlapsRun) ? kept : [...kept, run];
};

const NOTHING_KEPT: readonly PhraseRun[] = [];
const LONGEST_FIRST: ["desc", "asc"] = ["desc", "asc"];

const toPositionPair = ({ phrase, start }: PhraseRun): [string, number] => [phrase, start];

/**
 * The names the meaning really uses, with the word each first starts at. Longer names win and their words are spent:
 * in "himpunan bagian dari A" the name "himpunan bagian" is read, so "bagian dari" (parthood) is not.
 */
const mentionedPositionsOf = (card: GlossaryCardData): PhrasePositions => {
  const longestFirst = orderBy(memoizedNameRuns(card), [readLength, readStart], LONGEST_FIRST);
  const keptRuns = sortBy(reduce(longestFirst, keepIfFree, NOTHING_KEPT), readStart);
  return fromPairs(map(uniqBy(keptRuns, readPhrase), toPositionPair));
};

/** The names the meaning uses, read once per entry. */
export const meaningPhrasesOf = memoize(mentionedPositionsOf, readCardId);

const isNotFound = (position: number) => position === NOT_FOUND;

/** The word at which the meaning first names the other entry, or -1 when it does not name it. */
export const mentionPositionIn = (meaningPhrases: PhrasePositions, other: GlossaryCardData) => {
  const positionOf = (phrase: string): number => get(meaningPhrases, [phrase], NOT_FOUND);
  const positions = reject(map(memoizedNamePhrases(other), positionOf), isNotFound);
  return min(positions) ?? NOT_FOUND;
};

/** The ids of the entries named in too many meanings to tell anything about a relation. */
const commonNamesOf = (cards: readonly GlossaryCardData[]): ReadonlySet<string> => {
  /** How everyday a name is shows in every place its words appear, even inside a longer name. */
  const phrasesInMeaning = (card: GlossaryCardData) => uniq(map(memoizedNameRuns(card), readPhrase));
  const meaningCountByPhrase = countBy(flatMap(cards, phrasesInMeaning));
  const commonestCount = cards.length * COMMONEST_SHARE;
  const isCommonPhrase = (phrase: string) => get(meaningCountByPhrase, [phrase], 0) > commonestCount;
  const isCommon = (card: GlossaryCardData) => some(memoizedNamePhrases(card), isCommonPhrase);
  return new Set(map(filter(cards, isCommon), readCardId));
};

/** Worked out once for the whole glossary, then shared by every entry page. */
export const commonNamesIn = memoize(commonNamesOf);
