// The profile study calendar: one shaded square per day, by the reader's own date, from what this device keeps.
import {
  chunk,
  constant,
  countBy,
  filter,
  groupBy,
  keys,
  last,
  map,
  mapValues,
  orderBy,
  padStart,
  range,
  reduce,
  split,
  sumBy,
  uniq,
} from "lodash-es";
import { match } from "ts-pattern";

const DAYS_PER_WEEK = 7;
const WEEKS_SHOWN = 53;
/** Days are counted from Monday, as Indonesian calendars do. */
const MONDAY_OFFSET = 6;
/** Finished formats a day needs to reach each shade after the empty one. */
const LEVEL_THRESHOLDS = [1, 2, 4, 7] as const;

export interface StudiedPage {
  readonly completedAt: string;
}

export interface PointsEntry {
  readonly xp: number;
  readonly createdAt: string;
}

export interface DayTotals {
  readonly formats: number;
  readonly points: number;
}

export interface CalendarDay extends DayTotals {
  readonly date: string;
  readonly level: number;
}

export interface StudyCalendar {
  readonly weeks: readonly (readonly CalendarDay[])[];
  readonly activeDays: number;
  readonly longestRun: number;
}

const twoDigits = (value: number) => padStart(String(value), 2, "0");

/** A moment as the reader's own calendar date, YYYY-MM-DD. */
export const localDateOf = (moment: Date): string =>
  `${moment.getFullYear()}-${twoDigits(moment.getMonth() + 1)}-${twoDigits(moment.getDate())}`;

const localDateOfTimestamp = (timestamp: string) => localDateOf(new Date(timestamp));

/** A calendar date as local midnight, so adding days never crosses a time-zone line. */
const midnightOf = (date: string) => {
  const [year, month, day] = map(split(date, "-"), Number);
  return new Date(year, month - 1, day);
};

const shiftDays = (date: string, days: number) => {
  const moment = midnightOf(date);
  return localDateOf(new Date(moment.getFullYear(), moment.getMonth(), moment.getDate() + days));
};

const studiedOnOf = ({ completedAt }: StudiedPage) => localDateOfTimestamp(completedAt);
const earnedOnOf = ({ createdAt }: PointsEntry) => localDateOfTimestamp(createdAt);
const sumPoints = (entries: readonly PointsEntry[]) => sumBy(entries, "xp");

/** What each day held: formats finished and points earned. */
export function dailyTotalsOf(pages: readonly StudiedPage[], entries: readonly PointsEntry[]) {
  const formatsByDay = countBy(pages, studiedOnOf);
  const pointsByDay = mapValues(groupBy(entries, earnedOnOf), sumPoints);
  const days = uniq([...keys(formatsByDay), ...keys(pointsByDay)]);
  const totalsOf = (date: string): [string, DayTotals] => [
    date,
    { formats: formatsByDay[date] ?? 0, points: pointsByDay[date] ?? 0 },
  ];
  return new Map(map(days, totalsOf));
}

const isReached = (formats: number) => (threshold: number) => formats >= threshold;

/** 0 for a day without study, then 1 to 4 as more formats are finished; points alone still light the first shade. */
export const levelOf = ({ formats, points }: DayTotals): number => {
  const reached = filter(LEVEL_THRESHOLDS, isReached(formats)).length;
  return reached === 0 && points > 0 ? 1 : reached;
};

const isActive = ({ formats, points }: DayTotals) => formats > 0 || points > 0;

interface RunCount {
  readonly current: number;
  readonly longest: number;
}

const countRun = ({ current, longest }: RunCount, day: CalendarDay): RunCount => {
  const next = isActive(day) ? current + 1 : 0;
  return { current: next, longest: Math.max(longest, next) };
};

/** The 53 weeks that end with the week of `lastDate`, each from Monday to Sunday, cut off after `lastDate`. */
export function studyCalendarOf(lastDate: string, totals: ReadonlyMap<string, DayTotals>): StudyCalendar {
  const lastWeekday = (midnightOf(lastDate).getDay() + MONDAY_OFFSET) % DAYS_PER_WEEK;
  const firstDate = shiftDays(lastDate, -(lastWeekday + (WEEKS_SHOWN - 1) * DAYS_PER_WEEK));
  const dayCount = (WEEKS_SHOWN - 1) * DAYS_PER_WEEK + lastWeekday + 1;
  const dayAt = (offset: number): CalendarDay => {
    const date = shiftDays(firstDate, offset);
    const dayTotals = totals.get(date) ?? { formats: 0, points: 0 };
    return { date, ...dayTotals, level: levelOf(dayTotals) };
  };
  const days = map(range(dayCount), dayAt);
  const { longest } = reduce(days, countRun, { current: 0, longest: 0 });
  return { weeks: chunk(days, DAYS_PER_WEEK), activeDays: filter(days, isActive).length, longestRun: longest };
}

/** Calendar years with any study, newest first, for the year choice; empty while there is only one. */
export function yearsWithStudy(totals: ReadonlyMap<string, DayTotals>): readonly number[] {
  const yearOf = (date: string) => Number(date.slice(0, 4));
  const years = orderBy(uniq(map([...totals.keys()], yearOf)), [], ["desc"]);
  return years.length > 1 ? years : [];
}

/** The last day a year's calendar shows: its 31 December, or today for the running year. */
export const lastDateOfYear = (year: number, today: string): string => {
  const yearEnd = `${year}-12-31`;
  return yearEnd < today ? yearEnd : today;
};

export const newestDateOf = (calendar: StudyCalendar): string => last(last(calendar.weeks))?.date ?? "";

/** How far an arrow key moves through the calendar: up and down one day, left and right one week; null for other keys. */
export const daysMovedByKey = (key: string): number | null =>
  match(key)
    .with("ArrowUp", constant(-1))
    .with("ArrowDown", constant(1))
    .with("ArrowLeft", constant(-DAYS_PER_WEEK))
    .with("ArrowRight", constant(DAYS_PER_WEEK))
    .otherwise(constant(null));
