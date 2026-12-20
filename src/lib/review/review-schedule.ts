/**
 * Ulang Ingat brings back glossary cards of topics the reader has started, on a Leitner schedule: a card the
 * reader knew waits longer each time, a card they missed comes back the next day.
 */
import { keyBy, sortBy, uniq } from "lodash-es";
import { GLOSSARY_ENTRIES, type GlossaryEntry } from "@/data/glossary";
import type { ReviewCardRecord } from "@/lib/database";
import { parseCompletionKey } from "@/lib/completion-key";
import { SECTION_BY_SLUG } from "@/lib/gamification/points";

/** Days a card waits after the reader knew it, by the box it moves into. */
export const REVIEW_INTERVAL_DAYS = [1, 3, 7, 14, 30] as const;
/** A short practice: a few cards a day keep the habit without becoming homework. */
export const SESSION_SIZE = 5;

const MILLISECONDS_PER_DAY = 86_400_000;
const ISOMETRIC_DATE_LENGTH = "YYYY-MM-DD".length;
const LAST_BOX = REVIEW_INTERVAL_DAYS.length - 1;

export const addDays = (isometricDate: string, days: number) => {
  const shiftedTime = new Date(isometricDate).getTime() + days * MILLISECONDS_PER_DAY;
  return new Date(shiftedTime).toISOString().slice(0, ISOMETRIC_DATE_LENGTH);
};

const readSectionId = (completionKey: string) => parseCompletionKey(completionKey).sectionId;

/** Glossary cards of the topics with at least one finished format, in the order the topics introduce them. */
export function cardsOfStartedTopics(completedKeys: readonly string[]): readonly GlossaryEntry[] {
  const startedSectionIds = new Set(uniq(completedKeys.map(readSectionId)));
  const isFromStartedTopic = ({ topic }: GlossaryEntry) => {
    const section = SECTION_BY_SLUG[topic];
    return section !== undefined && startedSectionIds.has(section.id);
  };
  return GLOSSARY_ENTRIES.filter(isFromStartedTopic);
}

interface SessionInput {
  readonly cards: readonly GlossaryEntry[];
  readonly records: readonly ReviewCardRecord[];
  readonly today: string;
}

/** Today's cards: the ones due, longest waiting first, then cards never seen, up to the session size. */
export function pickSessionCards({ cards, records, today }: SessionInput): readonly GlossaryEntry[] {
  const recordById = keyBy(records, "cardId");
  const isDue = ({ id }: GlossaryEntry) => {
    const record = recordById[id];
    return record !== undefined && record.dueDate <= today;
  };
  const isNew = ({ id }: GlossaryEntry) => recordById[id] === undefined;
  const readDueDate = ({ id }: GlossaryEntry) => recordById[id].dueDate;
  const dueCards = sortBy(cards.filter(isDue), readDueDate);
  const newCards = cards.filter(isNew);
  return [...dueCards, ...newCards].slice(0, SESSION_SIZE);
}

interface AnswerInput {
  readonly cardId: string;
  readonly earlier: ReviewCardRecord | undefined;
  readonly remembered: boolean;
  readonly today: string;
}

/**
 * Where a card goes after an answer: one box up when known, so even a new card the reader already knew waits
 * longer than a missed one; back to the first box, and tomorrow, when missed.
 */
export function scheduleAfterAnswer({ cardId, earlier, remembered, today }: AnswerInput): ReviewCardRecord {
  const earlierBox = earlier?.box ?? 0;
  const box = remembered ? Math.min(earlierBox + 1, LAST_BOX) : 0;
  return { cardId, box, dueDate: addDays(today, REVIEW_INTERVAL_DAYS[box]) };
}
