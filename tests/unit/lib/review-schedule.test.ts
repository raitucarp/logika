import { describe, expect, it } from "vitest";
import { GLOSSARY_ENTRIES, type GlossaryEntry } from "@/data/glossary";
import type { ReviewCardRecord } from "@/lib/database";
import { SECTION_BY_SLUG } from "@/lib/gamification/points";
import {
  REVIEW_INTERVAL_DAYS,
  SESSION_SIZE,
  addDays,
  cardsOfStartedTopics,
  pickSessionCards,
  scheduleAfterAnswer,
} from "@/lib/review/review-schedule";

const TODAY = "2026-12-21";
const [firstEntry] = GLOSSARY_ENTRIES;
const { id: firstSectionId } = SECTION_BY_SLUG[firstEntry.topic];
const isFromFirstTopic = ({ topic }: GlossaryEntry) => topic === firstEntry.topic;
const readId = ({ id }: GlossaryEntry) => id;
const firstTopicCards = GLOSSARY_ENTRIES.filter(isFromFirstTopic);
const recordOf = (cardId: string, dueDate: string): ReviewCardRecord => ({ cardId, box: 1, dueDate });

describe("Ulang Ingat cards", () => {
  it("offers only cards of topics with a finished format", () => {
    expect(cardsOfStartedTopics([])).toEqual([]);
    expect(cardsOfStartedTopics([`${firstSectionId}:landing`])).toEqual(firstTopicCards);
  });

  it("puts due cards first, oldest first, then new ones, at most a session", () => {
    const cards = GLOSSARY_ENTRIES.slice(0, 10);
    const records = [
      recordOf(cards[4].id, "2026-12-20"),
      recordOf(cards[2].id, "2026-12-01"),
      recordOf(cards[0].id, "2027-01-05"),
    ];
    const picked = pickSessionCards({ cards, records, today: TODAY });
    expect(picked.length).toBe(SESSION_SIZE);
    expect(picked[0].id).toBe(cards[2].id);
    expect(picked[1].id).toBe(cards[4].id);
    expect(picked.map(readId)).not.toContain(cards[0].id);
  });
});

describe("Ulang Ingat schedule", () => {
  it("moves a known card up a box and a missed one back to the start", () => {
    const known = scheduleAfterAnswer({ cardId: "a", earlier: undefined, remembered: true, today: TODAY });
    expect(known).toEqual({ cardId: "a", box: 1, dueDate: addDays(TODAY, REVIEW_INTERVAL_DAYS[1]) });
    const knownAgain = scheduleAfterAnswer({ cardId: "a", earlier: known, remembered: true, today: TODAY });
    expect(knownAgain.box).toBe(2);
    expect(knownAgain.dueDate).toBe(addDays(TODAY, REVIEW_INTERVAL_DAYS[2]));
    const missed = scheduleAfterAnswer({ cardId: "a", earlier: knownAgain, remembered: false, today: TODAY });
    expect(missed).toEqual({ cardId: "a", box: 0, dueDate: "2026-12-22" });
  });

  it("never waits longer than the last box", () => {
    const top = { cardId: "a", box: REVIEW_INTERVAL_DAYS.length - 1, dueDate: TODAY };
    const after = scheduleAfterAnswer({ cardId: "a", earlier: top, remembered: true, today: TODAY });
    expect(after.box).toBe(REVIEW_INTERVAL_DAYS.length - 1);
  });
});
