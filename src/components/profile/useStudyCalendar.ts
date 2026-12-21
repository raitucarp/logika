"use client";

import { useEffect, useMemo, useState } from "react";
import { useAtomValue } from "jotai";
import { database, type ActivityLogRecord, type CompletedPageRecord } from "@/lib/database";
import {
  dailyTotalsOf,
  lastDateOfYear,
  localDateOf,
  studyCalendarOf,
  yearsWithStudy,
  type DayTotals,
  type StudyCalendar,
} from "@/lib/gamification/activity-calendar";
import { gamificationAtom } from "@/store/atoms";

/** "recent" shows the last 53 weeks; a year shows that calendar year. */
export type CalendarRange = "recent" | number;

export interface StudyCalendarModel {
  readonly calendar: StudyCalendar;
  readonly years: readonly number[];
  readonly range: CalendarRange;
  readonly chooseRange: (range: CalendarRange) => void;
  readonly currentStreak: number;
  readonly longestStreak: number;
}

interface StoredStudy {
  readonly pages: readonly CompletedPageRecord[];
  readonly entries: readonly ActivityLogRecord[];
}

const NOTHING_STORED: StoredStudy = { pages: [], entries: [] };

const readStoredStudy = async (): Promise<StoredStudy> => {
  if (!database) return NOTHING_STORED;
  const { completedPages, activityLogs } = database;
  const [pages, entries] = await Promise.all([completedPages.toArray(), activityLogs.toArray()]);
  return { pages, entries };
};

/** Finished formats and points read from this device, read again whenever progress changes. */
function useStoredStudy(progressMark: string) {
  const [stored, setStored] = useState(NOTHING_STORED);
  const readAgain = () => {
    void readStoredStudy().then(setStored);
  };
  useEffect(readAgain, [progressMark]);
  return stored;
}

const lastDateOf = (range: CalendarRange, today: string) => (range === "recent" ? today : lastDateOfYear(range, today));

/** The study calendar of the chosen range with the streak numbers the rest of the profile shows. */
export function useStudyCalendar(): StudyCalendarModel {
  const { completedKeys, totalXp, streakDays } = useAtomValue(gamificationAtom);
  const [range, chooseRange] = useState<CalendarRange>("recent");
  const { pages, entries } = useStoredStudy(`${completedKeys.length}:${totalXp}`);
  const totals: ReadonlyMap<string, DayTotals> = useMemo(() => dailyTotalsOf(pages, entries), [pages, entries]);
  const today = localDateOf(new Date());
  const calendar = useMemo(() => studyCalendarOf(lastDateOf(range, today), totals), [range, today, totals]);
  const years = useMemo(() => yearsWithStudy(totals), [totals]);
  // The streak on the profile is the stored one; the calendar can only show a longer run, never a shorter one.
  const longestStreak = Math.max(calendar.longestRun, streakDays);
  return { calendar, years, range, chooseRange, currentStreak: streakDays, longestStreak };
}
