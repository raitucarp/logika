import { filter, flatMap, fromPairs, get, groupBy, map, memoize, sortBy, toPairs, uniqBy } from "lodash-es";
import { UNRELATED_GLOSSARY_PAIRS } from "@/data/glossary-kin";
import { cardNamePhrasesOf, commonNamesIn, meaningPhrasesOf } from "./glossary-mentions";
import type { GlossaryCardData } from "./glossaryData";

/** One meaning naming another entry: whose meaning it is, which entry it names, and the word the name starts at. */
export interface GlossaryMention {
  readonly naming: GlossaryCardData;
  readonly named: GlossaryCardData;
  readonly position: number;
}

type MentionsById = Readonly<Record<string, readonly GlossaryMention[]>>;

/** Every telling mention in the glossary, looked up from either end. */
export interface GlossaryMentionIndex {
  /** By entry id: the entries its meaning names, in the order it names them. */
  readonly mentionsIn: MentionsById;
  /** By entry id: the meanings that name it, in glossary order. */
  readonly mentionsOf: MentionsById;
}

/** A name phrase and the card it names. */
interface PhraseOwner {
  readonly phrase: string;
  readonly card: GlossaryCardData;
}

const PAIR_JOINT = " ";
const NO_OWNERS: readonly PhraseOwner[] = [];

const readCardId = ({ entry }: GlossaryCardData) => entry.id;
const readPosition = ({ position }: GlossaryMention) => position;
const readNamedId = ({ named }: GlossaryMention) => readCardId(named);
const readPhrase = ({ phrase }: PhraseOwner) => phrase;

const pairKeysOf = ([first, second]: readonly string[]) => [first + PAIR_JOINT + second, second + PAIR_JOINT + first];
const UNRELATED_PAIR_KEYS: ReadonlySet<string> = new Set(flatMap(UNRELATED_GLOSSARY_PAIRS, pairKeysOf));

/** Whether the two entries may be related through a word their meanings share; listed pairs share it in two senses. */
export const isRelatablePair = (id: string, otherId: string) => !UNRELATED_PAIR_KEYS.has(id + PAIR_JOINT + otherId);

const phraseOwnersOf = (card: GlossaryCardData): readonly PhraseOwner[] => {
  const ownerOf = (phrase: string): PhraseOwner => ({ phrase, card });
  return map(cardNamePhrasesOf(card), ownerOf);
};

const buildMentionIndex = (cards: readonly GlossaryCardData[]): GlossaryMentionIndex => {
  const commonNames = commonNamesIn(cards);
  const ownersByPhrase = groupBy(flatMap(cards, phraseOwnersOf), readPhrase);
  const mentionsInCard = (card: GlossaryCardData): readonly GlossaryMention[] => {
    const ownId = readCardId(card);
    const mentionsAt = ([phrase, position]: [string, number]) => {
      const mentionOf = ({ card: named }: PhraseOwner): GlossaryMention => ({ naming: card, named, position });
      return map(get(ownersByPhrase, [phrase], NO_OWNERS), mentionOf);
    };
    const isTelling = ({ named }: GlossaryMention) => {
      const namedId = readCardId(named);
      return namedId !== ownId && !commonNames.has(namedId) && isRelatablePair(ownId, namedId);
    };
    const earliestFirst = sortBy(flatMap(toPairs(meaningPhrasesOf(card)), mentionsAt), readPosition);
    return filter(uniqBy(earliestFirst, readNamedId), isTelling);
  };
  const toEntryMentions = (card: GlossaryCardData): [string, readonly GlossaryMention[]] => [
    readCardId(card),
    mentionsInCard(card),
  ];
  const mentionsIn: MentionsById = fromPairs(map(cards, toEntryMentions));
  const readMentionsIn = (card: GlossaryCardData) => mentionsIn[readCardId(card)];
  const mentionsOf: MentionsById = groupBy(flatMap(cards, readMentionsIn), readNamedId);
  return { mentionsIn, mentionsOf };
};

/** Worked out once for the whole glossary, then shared by every entry page. */
export const mentionIndexOf = memoize(buildMentionIndex);
