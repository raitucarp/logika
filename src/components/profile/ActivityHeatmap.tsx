"use client";

import React, { useState } from "react";
import { find, flatten } from "lodash-es";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { surface } from "@/components/ui/recipes";
import { newestDateOf, type CalendarDay } from "@/lib/gamification/activity-calendar";
import { dayDetailOf } from "@/lib/gamification/activity-calendar-text";
import { activityHeatmap as styles } from "./ActivityHeatmap.styles";
import { HeatmapGrid } from "./ActivityHeatmapGrid";
import { DayDetail, HeatmapLegend, HeatmapSummary, RangeChoice } from "./ActivityHeatmapParts";
import { useStudyCalendar } from "./useStudyCalendar";

const { heatmap } = skilltreeCopy;
const FRAME_CLASS_NAME = surface({ padding: "md" });
const HEADING_ID = "kalender-belajar";

interface FrameProps {
  readonly children: React.ReactNode;
}

const HeatmapFrame = ({ children }: FrameProps) => (
  <section className={FRAME_CLASS_NAME} aria-labelledby={HEADING_ID}>
    {children}
  </section>
);

const HeatmapHeader = ({ children }: FrameProps) => (
  <div className={styles.header()}>
    <div>
      <h2 id={HEADING_ID} className={styles.title()}>
        {heatmap.title}
      </h2>
      <p className={styles.description()}>{heatmap.description}</p>
    </div>
    {children}
  </div>
);

/** On a narrow screen the weeks scroll sideways, opening at the newest week on the right. */
const HeatmapScroller = ({ children }: FrameProps) => <div className={styles.scroller()}>{children}</div>;

const HeatmapFooter = ({ children }: FrameProps) => <div className={styles.footer()}>{children}</div>;

const PrivacyNote = () => <p className={styles.note()}>{heatmap.privacyNote}</p>;

/** A square for every day of the last 53 weeks, shaded by how much was studied, with the streaks beside it. */
export function ActivityHeatmap() {
  const { calendar, years, range, chooseRange, currentStreak, longestStreak } = useStudyCalendar();
  const newestDate = newestDateOf(calendar);
  const [chosenDate, chooseDate] = useState("");
  const isChosenDay = ({ date }: CalendarDay) => date === chosenDate;
  const chosenDay = find(flatten(calendar.weeks), isChosenDay);
  const selectedDate = chosenDay ? chosenDate : newestDate;
  const detail = chosenDay ? dayDetailOf(chosenDay) : heatmap.detailHint;
  return (
    <HeatmapFrame>
      <HeatmapHeader>
        <RangeChoice years={years} range={range} onChoose={chooseRange} />
      </HeatmapHeader>
      <HeatmapSummary activeDays={calendar.activeDays} currentStreak={currentStreak} longestStreak={longestStreak} />
      <HeatmapScroller>
        <HeatmapGrid calendar={calendar} selectedDate={selectedDate} onSelect={chooseDate} />
      </HeatmapScroller>
      <HeatmapFooter>
        <DayDetail detail={detail} />
        <HeatmapLegend />
      </HeatmapFooter>
      <PrivacyNote />
    </HeatmapFrame>
  );
}
