/** The words the study calendar shows: month and weekday names in Indonesian, and the line for one day. */
import { compact, isEmpty, join, map, range, split } from "lodash-es";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { formatPointCount } from "./point-rates";
import type { CalendarDay, StudyCalendar } from "./activity-calendar";

const { heatmap } = skilltreeCopy;
const LOCALE = "id-ID";
const MONTH_FORMAT = new Intl.DateTimeFormat(LOCALE, { month: "short" });
const WEEKDAY_FORMAT = new Intl.DateTimeFormat(LOCALE, { weekday: "short" });
const FULL_DATE_FORMAT = new Intl.DateTimeFormat(LOCALE, {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});
/** 5 January 2026 was a Monday; the seven days after it name the rows from Monday to Sunday. */
const FIRST_MONDAY = new Date(2026, 0, 5);
const DAYS_PER_WEEK = 7;

const dateOf = (isometricDate: string) => {
  const [year, month, day] = map(split(isometricDate, "-"), Number);
  return new Date(year, month - 1, day);
};

const weekdayNameOf = (offset: number) =>
  WEEKDAY_FORMAT.format(new Date(FIRST_MONDAY.getFullYear(), FIRST_MONDAY.getMonth(), FIRST_MONDAY.getDate() + offset));

/** Short weekday names from Monday to Sunday: Sen, Sel, Rab, Kam, Jum, Sab, Min. */
export const WEEKDAY_NAMES: readonly string[] = map(range(DAYS_PER_WEEK), weekdayNameOf);

const monthOf = (week: readonly CalendarDay[]) => week[0].date.slice(0, 7);

/** A short month name above each week that starts a new month, and an empty label elsewhere. */
export function monthLabelsOf({ weeks }: StudyCalendar): readonly string[] {
  const labelOf = (week: readonly CalendarDay[], index: number) => {
    const isNewMonth = index === 0 || monthOf(week) !== monthOf(weeks[index - 1]);
    return isNewMonth ? MONTH_FORMAT.format(dateOf(week[0].date)) : "";
  };
  return map(weeks, labelOf);
}

/** The full date, for example "Sabtu, 20 Desember 2026". */
export const fullDateOf = (isometricDate: string) => FULL_DATE_FORMAT.format(dateOf(isometricDate));

/** What a day held, for example "3 format selesai · 120 poin, Sabtu, 20 Desember 2026". */
export function dayDetailOf({ date, formats, points }: CalendarDay): string {
  const formatsPart = formats > 0 ? `${formats} ${heatmap.formatsSuffix}` : "";
  const pointsPart = points > 0 ? `${formatPointCount(points)} ${heatmap.pointsSuffix}` : "";
  const parts = compact([formatsPart, pointsPart]);
  const studied = isEmpty(parts) ? heatmap.emptyDay : join(parts, " · ");
  return `${studied}, ${fullDateOf(date)}`;
}
