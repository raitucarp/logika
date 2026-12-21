"use client";

import { useEffect, useRef, useState } from "react";
import { useAtom, useSetAtom } from "jotai";
import { find, includes } from "lodash-es";
import pagesCopy from "@/data/copy/pages.json";
import type { GlossaryEntry } from "@/data/glossary";
import type { ReviewCardRecord } from "@/lib/database";
import { getTodayIsometric, recordReviewDay } from "@/lib/gamification";
import { cardsOfStartedTopics, pickSessionCards, scheduleAfterAnswer } from "@/lib/review/review-schedule";
import { readReviewRecords, saveReviewRecord } from "@/lib/review/review-store";
import { gamificationAtom, xpToastAtom } from "@/store/atoms";

const { toastTitle } = pagesCopy.review;

/** Loading until progress and the schedule are read; then the cards, or why there are none. */
export type ReviewStage = "loading" | "empty" | "practising" | "done";

export interface ReviewSession {
  readonly stage: ReviewStage;
  readonly cards: readonly GlossaryEntry[];
  readonly cardIndex: number;
  readonly isRevealed: boolean;
  readonly rememberedCount: number;
  readonly reveal: () => void;
  readonly answer: (remembered: boolean) => void;
}

const NO_CARDS: readonly GlossaryEntry[] = [];

const sessionCardsOf = (completedKeys: readonly string[], records: readonly ReviewCardRecord[], today: string) =>
  pickSessionCards({ cards: cardsOfStartedTopics(completedKeys), records, today });

interface StageFlags {
  readonly isLoading: boolean;
  readonly isFinished: boolean;
  readonly hasReviewedToday: boolean;
  readonly hasStarted: boolean;
  readonly hasCards: boolean;
}

/** A day already practised shows as done until the reader starts nothing new; no cards means nothing started. */
function stageOf({ isLoading, isFinished, hasReviewedToday, hasStarted, hasCards }: StageFlags): ReviewStage {
  if (isLoading) return "loading";
  if (isFinished || (hasReviewedToday && !hasStarted)) return "done";
  return hasCards ? "practising" : "empty";
}

/** One day's Ulang Ingat: picks the cards, moves each on the schedule, and pays once the last one is answered. */
export function useReviewSession(): ReviewSession {
  const [gamification, setGamification] = useAtom(gamificationAtom);
  const setToast = useSetAtom(xpToastAtom);
  const [records, setRecords] = useState<readonly ReviewCardRecord[] | null>(null);
  const [cardIndex, setCardIndex] = useState(0);
  const [isRevealed, setRevealed] = useState(false);
  const [rememberedCount, setRememberedCount] = useState(0);
  const toastIdRef = useRef(0);
  const { hydrated, completedKeys, reviewDays } = gamification;
  const today = getTodayIsometric();
  const hasReviewedToday = includes(reviewDays, today);

  const loadRecords = () => {
    const keepRecords = (storedRecords: readonly ReviewCardRecord[]) => setRecords(storedRecords);
    void readReviewRecords().then(keepRecords);
  };
  useEffect(loadRecords, []);

  /** Answers are saved, not fed back into `records`, so the day's cards stay the same until the page reloads. */
  const cards = hydrated && records !== null ? sessionCardsOf(completedKeys, records, today) : NO_CARDS;

  const finishDay = async () => {
    const result = await recordReviewDay(gamification);
    setGamification(result.snapshot);
    if (result.newlyEarnedXp <= 0) return;
    toastIdRef.current += 1;
    const badgeName = result.newBadges[0]?.name;
    setToast({ id: toastIdRef.current, title: toastTitle, xp: result.newlyEarnedXp, badgeName });
  };

  const answer = (remembered: boolean) => {
    const { id: cardId } = cards[cardIndex];
    const earlier = find(records, { cardId });
    void saveReviewRecord(scheduleAfterAnswer({ cardId, earlier, remembered, today }));
    if (remembered) setRememberedCount(rememberedCount + 1);
    setRevealed(false);
    setCardIndex(cardIndex + 1);
    if (cardIndex + 1 === cards.length) void finishDay();
  };
  const reveal = () => setRevealed(true);

  const stage = stageOf({
    isLoading: !hydrated || records === null,
    isFinished: cards.length > 0 && cardIndex >= cards.length,
    hasReviewedToday,
    hasStarted: cardIndex > 0,
    hasCards: cards.length > 0,
  });
  return { stage, cards, cardIndex, isRevealed, rememberedCount, reveal, answer };
}
