import { at, compact, filter, findIndex, flatMap, includes, keyBy, size, sortBy, take, uniqBy } from "lodash-es";
import { BORROWED_GLOSSARY_IDS, GLOSSARY_KIN_FAMILIES } from "@/data/glossary-kin";
import { commonNamesIn, meaningPhrasesOf, mentionPositionIn, NOT_FOUND } from "./glossary-mentions";
import type { GlossaryCardData, GlossaryGroup } from "./glossaryData";

/** At most this many related cards under an entry. */
export const MAXIMUM_RELATED_CARDS = 6;

const readCardId = ({ entry }: GlossaryCardData) => entry.id;
const isNotBorrowed = (card: GlossaryCardData) => !includes(BORROWED_GLOSSARY_IDS, readCardId(card));

/** The entry's kin from every family it belongs to, closest families first, each family in its own order. */
const kinCardsOf = (id: string, cards: readonly GlossaryCardData[]): readonly GlossaryCardData[] => {
  const holdsEntry = (family: readonly string[]) => includes(family, id);
  const families = sortBy(filter(GLOSSARY_KIN_FAMILIES, holdsEntry), size);
  return compact(at(keyBy(cards, readCardId), flatMap(families)));
};

/**
 * The cards worth reading next to this one: first the entries its meaning names, in the order it names them (leaving
 * out names too common to mean much); then its kin, whatever chapter they are in; then the entries of the same topic;
 * then its nearest neighbours in the chapter. Entries a chapter only borrows are never offered for merely standing
 * near this one. Never the entry itself, never twice.
 */
export function relatedCardsOf(
  card: GlossaryCardData,
  group: GlossaryGroup,
  cards: readonly GlossaryCardData[]
): readonly GlossaryCardData[] {
  const { entry } = card;
  const { id, topic } = entry;
  const meaningPhrases = meaningPhrasesOf(card);
  const commonNames = commonNamesIn(cards);
  const isOtherEntry = (other: GlossaryCardData) => readCardId(other) !== id;
  const otherCards = filter(cards, isOtherEntry);
  const mentionPositionOf = (other: GlossaryCardData) => mentionPositionIn(meaningPhrases, other);
  const isTellingMention = (other: GlossaryCardData) =>
    !commonNames.has(readCardId(other)) && mentionPositionOf(other) !== NOT_FOUND;
  const mentionedCards = sortBy(filter(otherCards, isTellingMention), mentionPositionOf);
  const isOfSameTopic = ({ entry: other }: GlossaryCardData) => other.topic === topic;
  const kinCards = filter(kinCardsOf(id, cards), isOtherEntry);
  const sameTopicCards = filter(filter(otherCards, isOfSameTopic), isNotBorrowed);
  const { cards: chapterCards } = group;
  const positionInChapter = (other: GlossaryCardData) => {
    const isOther = (chapterCard: GlossaryCardData) => readCardId(chapterCard) === readCardId(other);
    return findIndex(chapterCards, isOther);
  };
  const ownPosition = positionInChapter(card);
  const distanceFromOwn = (other: GlossaryCardData) => Math.abs(positionInChapter(other) - ownPosition);
  const nearbyCards = filter(filter(chapterCards, isOtherEntry), isNotBorrowed);
  const neighbourCards = sortBy(nearbyCards, distanceFromOwn);
  const candidates = [...mentionedCards, ...kinCards, ...sameTopicCards, ...neighbourCards];
  return take(uniqBy(candidates, readCardId), MAXIMUM_RELATED_CARDS);
}
