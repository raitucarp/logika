import { match } from "ts-pattern";
import type { GamificationSnapshot } from "@/store/atoms";
import { constant } from "lodash-es";

const MILLISECONDS_PER_DAY = 86_400_000;
const MILLISECONDS_PER_MINUTE = 60_000;
const ISOMETRIC_DATE_LENGTH = "YYYY-MM-DD".length;
const FRESH_STREAK_DAYS = 1;
/** Studying the very next day grows the streak. */
const NEXT_DAY_GAP = 1;
/** One missed day can be covered by a streak freeze. */
const ONE_MISSED_DAY_GAP = 2;

export type StreakState = Pick<GamificationSnapshot, "streakDays" | "streakFreezeAvailable">;
type StreakInput = Pick<GamificationSnapshot, "lastActiveDate" | "streakDays" | "streakFreezeAvailable">;

/**
 * The reader's own calendar date. A UTC date would turn over at 07:00 in Jakarta, so studying before and after
 * breakfast would count as two days.
 */
export function getTodayIsometric(): string {
  const now = new Date();
  const localTime = now.getTime() - now.getTimezoneOffset() * MILLISECONDS_PER_MINUTE;
  const isometricTimestamp = new Date(localTime).toISOString();
  return isometricTimestamp.slice(0, ISOMETRIC_DATE_LENGTH);
}

const daysBetween = (fromIsometricDate: string, toIsometricDate: string): number => {
  const fromTime = new Date(fromIsometricDate).getTime();
  const toTime = new Date(toIsometricDate).getTime();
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
  const today = getTodayIsometric();
  const hasStudiedBefore = lastActiveDate !== "";
  const dayGap = hasStudiedBefore ? daysBetween(lastActiveDate, today) : null;
  const canSpendFreeze = streakFreezeAvailable > 0;
  const grownStreakDays = streakDays + 1;
  const sameDayStreakDays = Math.max(FRESH_STREAK_DAYS, streakDays);
  const streakHistory = { lastActiveDate, dayGap };
  const whenLastActiveDate = () => toStreakState(FRESH_STREAK_DAYS, streakFreezeAvailable);
  const whenToday = () => toStreakState(sameDayStreakDays, streakFreezeAvailable);
  const whenNextDayGap = () => toStreakState(grownStreakDays, streakFreezeAvailable);
  const whenOneMissedDayGap = () => toStreakState(grownStreakDays, streakFreezeAvailable - 1);
  return match(streakHistory)
    .with({ lastActiveDate: "" }, whenLastActiveDate)
    .with({ lastActiveDate: today }, whenToday)
    .with({ dayGap: NEXT_DAY_GAP }, whenNextDayGap)
    .with({ dayGap: ONE_MISSED_DAY_GAP }, constant(canSpendFreeze), whenOneMissedDayGap)
    .otherwise(whenLastActiveDate);
}
