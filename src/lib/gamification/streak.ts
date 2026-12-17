import { match } from "ts-pattern";
import type { GamificationSnapshot } from "@/store/atoms";

const MILLISECONDS_PER_DAY = 86_400_000;
const ISO_DATE_LENGTH = "YYYY-MM-DD".length;
const FRESH_STREAK_DAYS = 1;
/** Studying the very next day grows the streak. */
const NEXT_DAY_GAP = 1;
/** One missed day can be covered by a streak freeze. */
const ONE_MISSED_DAY_GAP = 2;

export type StreakState = Pick<GamificationSnapshot, "streakDays" | "streakFreezeAvailable">;
type StreakInput = Pick<GamificationSnapshot, "lastActiveDate" | "streakDays" | "streakFreezeAvailable">;

export function getTodayIso(): string {
  const now = new Date();
  const isoTimestamp = now.toISOString();
  return isoTimestamp.slice(0, ISO_DATE_LENGTH);
}

const daysBetween = (fromIsoDate: string, toIsoDate: string): number => {
  const fromTime = new Date(fromIsoDate).getTime();
  const toTime = new Date(toIsoDate).getTime();
  return Math.round((toTime - fromTime) / MILLISECONDS_PER_DAY);
};

const toStreakState = (streakDays: number, streakFreezeAvailable: number): StreakState => ({
  streakDays,
  streakFreezeAvailable,
});

/**
 * The streak after studying today: it starts on the first day, holds on the same day, grows on the next,
 * survives one missed day by spending a freeze, and otherwise starts over.
 */
export function computeUpdatedStreak(streakInput: StreakInput): StreakState {
  const { lastActiveDate, streakDays, streakFreezeAvailable } = streakInput;
  const today = getTodayIso();
  const hasStudiedBefore = lastActiveDate !== "";
  const dayGap = hasStudiedBefore ? daysBetween(lastActiveDate, today) : null;
  const canSpendFreeze = streakFreezeAvailable > 0;
  const grownStreakDays = streakDays + 1;
  const sameDayStreakDays = Math.max(FRESH_STREAK_DAYS, streakDays);
  const streakHistory = { lastActiveDate, dayGap };
  return match(streakHistory)
    .with({ lastActiveDate: "" }, () => toStreakState(FRESH_STREAK_DAYS, streakFreezeAvailable))
    .with({ lastActiveDate: today }, () => toStreakState(sameDayStreakDays, streakFreezeAvailable))
    .with({ dayGap: NEXT_DAY_GAP }, () => toStreakState(grownStreakDays, streakFreezeAvailable))
    .with(
      { dayGap: ONE_MISSED_DAY_GAP },
      () => canSpendFreeze,
      () => toStreakState(grownStreakDays, streakFreezeAvailable - 1)
    )
    .otherwise(() => toStreakState(FRESH_STREAK_DAYS, streakFreezeAvailable));
}
