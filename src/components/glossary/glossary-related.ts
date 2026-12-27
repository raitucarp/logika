import { filter, findIndex, sortBy, take, uniqBy } from "lodash-es";
import { commonNamesIn, meaningPhrasesOf, mentionPositionIn, NOT_FOUND } from "./glossary-mentions";
import type { GlossaryCardData, GlossaryGroup } from "./glossaryData";

/** At most this many related cards under an entry. */
export const MAXIMUM_RELATED_CARDS = 6;

const readCardId = ({ entry }: GlossaryCardData) => entry.id;

/**
 * The cards worth reading next to this one: first the entries its meaning names, in the order it names them (leaving
 * out names too common to mean much); then the entries of the same topic; then its nearest neighbours in the chapter.
 * Never the entry itself, never twice.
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
  const sameTopicCards = filter(otherCards, isOfSameTopic);
  const { cards: chapterCards } = group;
  const positionInChapter = (other: GlossaryCardData) => {
    const isOther = (chapterCard: GlossaryCardData) => readCardId(chapterCard) === readCardId(other);
    return findIndex(chapterCards, isOther);
  };
  const ownPosition = positionInChapter(card);
  const distanceFromOwn = (other: GlossaryCardData) => Math.abs(positionInChapter(other) - ownPosition);
  const neighbourCards = sortBy(filter(chapterCards, isOtherEntry), distanceFromOwn);
  const candidates = [...mentionedCards, ...sameTopicCards, ...neighbourCards];
  return take(uniqBy(candidates, readCardId), MAXIMUM_RELATED_CARDS);
}
