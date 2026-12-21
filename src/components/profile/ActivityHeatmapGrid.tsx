"use client";

import React, { useRef } from "react";
import { clamp, findIndex, flatten, map, range } from "lodash-es";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { daysMovedByKey, type CalendarDay, type StudyCalendar } from "@/lib/gamification/activity-calendar";
import { WEEKDAY_NAMES, dayDetailOf, monthLabelsOf } from "@/lib/gamification/activity-calendar-text";
import { activityHeatmap as styles } from "./ActivityHeatmap.styles";

const { heatmap } = skilltreeCopy;
const DAYS_PER_WEEK = 7;
/** Rows that keep their weekday name on screen; the others stay readable to screen readers only. */
const SHOWN_WEEKDAYS = new Set([0, 2, 4]);
const GRID_ROLE = "grid";
const CELL_ROLE = "gridcell";
const COLUMN_SCOPE = "col";
const ROW_SCOPE = "row";
const FOCUSED = 0;
const SKIPPED = -1;
const CELL_SLOT_CLASS_NAME = styles.cellSlot();
const MONTH_LABEL_CLASS_NAME = styles.monthLabel();
const MONTH_TEXT_CLASS_NAME = styles.monthText();
const WEEKDAY_COLUMN_CLASS_NAME = styles.weekdayColumn();
/** The shades a day can take, as the style variants name them. */
const LEVELS = [0, 1, 2, 3, 4] as const;

interface CellProps {
  readonly day: CalendarDay;
  readonly isSelected: boolean;
  readonly onSelect: (date: string) => void;
}

const HeatmapCell = ({ day, isSelected, onSelect }: CellProps) => {
  const { date, level } = day;
  const handleSelect = () => onSelect(date);
  const shade = LEVELS[level] ?? 0;
  const cellClassName = styles.cell({ level: shade, selected: isSelected });
  const tabIndex = isSelected ? FOCUSED : SKIPPED;
  return (
    <td
      role={CELL_ROLE}
      data-date={date}
      tabIndex={tabIndex}
      aria-label={dayDetailOf(day)}
      aria-selected={isSelected}
      className={CELL_SLOT_CLASS_NAME}
      onClick={handleSelect}
      onFocus={handleSelect}
      onMouseEnter={handleSelect}
    >
      <span className={cellClassName} />
    </td>
  );
};

interface MonthRowProps {
  readonly calendar: StudyCalendar;
}

const MonthRow = ({ calendar }: MonthRowProps) => {
  const renderMonth = (label: string, index: number) => (
    <th key={index} scope={COLUMN_SCOPE} className={MONTH_LABEL_CLASS_NAME}>
      <span className={MONTH_TEXT_CLASS_NAME}>{label}</span>
    </th>
  );
  const monthCells = map(monthLabelsOf(calendar), renderMonth);
  return (
    <tr>
      <td className={WEEKDAY_COLUMN_CLASS_NAME} />
      {monthCells}
    </tr>
  );
};

interface WeekdayRowProps {
  readonly weekday: number;
  readonly calendar: StudyCalendar;
  readonly selectedDate: string;
  readonly onSelect: (date: string) => void;
}

const WeekdayRow = ({ weekday, calendar, selectedDate, onSelect }: WeekdayRowProps) => {
  const labelClassName = styles.weekdayLabel({ shown: SHOWN_WEEKDAYS.has(weekday) });
  const renderDay = (week: readonly CalendarDay[], index: number) => {
    const day = week[weekday];
    if (!day) return <td key={index} />;
    return <HeatmapCell key={day.date} day={day} isSelected={day.date === selectedDate} onSelect={onSelect} />;
  };
  const dayCells = map(calendar.weeks, renderDay);
  return (
    <tr>
      <th scope={ROW_SCOPE} className={labelClassName}>
        <span>{WEEKDAY_NAMES[weekday]}</span>
      </th>
      {dayCells}
    </tr>
  );
};

interface GridTableProps {
  readonly tableRef: React.RefObject<HTMLTableElement | null>;
  readonly onKeyDown: (event: React.KeyboardEvent<HTMLTableElement>) => void;
  readonly head: React.ReactNode;
  readonly rows: React.ReactNode;
}

const GridTable = ({ tableRef, onKeyDown, head, rows }: GridTableProps) => (
  <table
    ref={tableRef}
    role={GRID_ROLE}
    aria-label={heatmap.gridLabel}
    className={styles.table()}
    onKeyDown={onKeyDown}
  >
    <thead>{head}</thead>
    <tbody>{rows}</tbody>
  </table>
);

export interface HeatmapGridProps {
  readonly calendar: StudyCalendar;
  readonly selectedDate: string;
  readonly onSelect: (date: string) => void;
}

/** The 53 weeks as a grid: arrow keys move one day or one week, and the chosen day is the one in the tab order. */
export function HeatmapGrid({ calendar, selectedDate, onSelect }: HeatmapGridProps) {
  const tableRef = useRef<HTMLTableElement>(null);
  const days = flatten(calendar.weeks);
  const handleKeyDown = (event: React.KeyboardEvent<HTMLTableElement>) => {
    const step = daysMovedByKey(event.key);
    if (step === null) return;
    event.preventDefault();
    const isSelectedDay = ({ date }: CalendarDay) => date === selectedDate;
    const nextIndex = clamp(findIndex(days, isSelectedDay) + step, 0, days.length - 1);
    const nextDate = days[nextIndex].date;
    onSelect(nextDate);
    tableRef.current?.querySelector<HTMLElement>(`[data-date="${nextDate}"]`)?.focus();
  };
  const renderWeekday = (weekday: number) => (
    <WeekdayRow key={weekday} weekday={weekday} calendar={calendar} selectedDate={selectedDate} onSelect={onSelect} />
  );
  const monthRow = <MonthRow calendar={calendar} />;
  const weekdayRows = map(range(DAYS_PER_WEEK), renderWeekday);
  return <GridTable tableRef={tableRef} onKeyDown={handleKeyDown} head={monthRow} rows={weekdayRows} />;
}
