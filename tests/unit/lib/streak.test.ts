import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { computeUpdatedStreak, getTodayIsometric } from "@/lib/gamification/streak";

const TODAY = "2026-12-17";
const streakAfter = (lastActiveDate: string, streakFreezeAvailable = 1) => {
  const streakInput = { lastActiveDate, streakDays: 6, streakFreezeAvailable };
  return computeUpdatedStreak(streakInput);
};

describe("study streak", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(`${TODAY}T08:00:00Z`));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("reads today as an ISO date", () => {
    expect(getTodayIsometric()).toBe(TODAY);
  });

  it("reads the reader's own date, not the UTC one, just after local midnight", () => {
    vi.setSystemTime(new Date(2026, 11, 17, 0, 30));
    expect(getTodayIsometric()).toBe(TODAY);
  });

  it("starts at one day for a first visit", () => {
    expect(streakAfter("")).toEqual({ streakDays: 1, streakFreezeAvailable: 1 });
  });

  it("holds on the same day", () => {
    expect(streakAfter(TODAY)).toEqual({ streakDays: 6, streakFreezeAvailable: 1 });
  });

  it("grows on the next day", () => {
    expect(streakAfter("2026-12-16", 0)).toEqual({ streakDays: 7, streakFreezeAvailable: 0 });
  });

  it("spends a freeze to survive one missed day", () => {
    expect(streakAfter("2026-12-15", 1)).toEqual({ streakDays: 7, streakFreezeAvailable: 0 });
  });

  it("starts over after a missed day without a freeze", () => {
    expect(streakAfter("2026-12-15", 0)).toEqual({ streakDays: 1, streakFreezeAvailable: 0 });
  });

  it("starts over after a long break, keeping its freezes", () => {
    expect(streakAfter("2026-12-01", 1)).toEqual({ streakDays: 1, streakFreezeAvailable: 1 });
  });
});
