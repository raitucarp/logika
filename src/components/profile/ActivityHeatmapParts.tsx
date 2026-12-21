"use client";

import React from "react";
import { map } from "lodash-es";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { surface } from "@/components/ui/recipes";
import { formatPointCount } from "@/lib/gamification";
import { activityHeatmap as styles } from "./ActivityHeatmap.styles";
import type { CalendarRange } from "./useStudyCalendar";

const { heatmap } = skilltreeCopy;
const TILE_CLASS_NAME = surface({ variant: "inset", radius: "2xl", padding: "xs", className: "text-center" });
const LEGEND_LEVELS = [0, 1, 2, 3, 4] as const;
const LIVE_REGION = "polite";
const CHOICE_ROLE = "group";
const LEGEND_SQUARE_LOOK = { selected: false, inLegend: true } as const;
const IS_HIDDEN_FROM_READERS = true;

type LegendLevel = (typeof LEGEND_LEVELS)[number];

interface FrameProps {
  readonly children: React.ReactNode;
}

const SummaryRow = ({ children }: FrameProps) => <div className={styles.summary()}>{children}</div>;

const ChoiceGroup = ({ children }: FrameProps) => (
  <div role={CHOICE_ROLE} aria-label={heatmap.yearChoiceLabel} className={styles.rangeChoice()}>
    {children}
  </div>
);

const LegendRow = ({ children }: FrameProps) => (
  <div className={styles.legend()} aria-hidden={IS_HIDDEN_FROM_READERS}>
    {children}
  </div>
);

const LegendWord = ({ children }: FrameProps) => <span>{children}</span>;

const DetailLine = ({ children }: FrameProps) => (
  <p className={styles.detail()} aria-live={LIVE_REGION}>
    {children}
  </p>
);

interface SummaryTileProps {
  readonly value: number;
  readonly label: string;
}

const SummaryTile = ({ value, label }: SummaryTileProps) => (
  <div className={TILE_CLASS_NAME}>
    <div className={styles.summaryValue()}>{formatPointCount(value)}</div>
    <div className={styles.summaryLabel()}>{label}</div>
  </div>
);

export interface HeatmapSummaryProps {
  readonly activeDays: number;
  readonly currentStreak: number;
  readonly longestStreak: number;
}

/** Days studied in the range shown, the streak running now, and the longest one. */
export const HeatmapSummary = ({ activeDays, currentStreak, longestStreak }: HeatmapSummaryProps) => (
  <SummaryRow>
    <SummaryTile value={activeDays} label={heatmap.activeDaysLabel} />
    <SummaryTile value={currentStreak} label={heatmap.currentStreakLabel} />
    <SummaryTile value={longestStreak} label={heatmap.longestStreakLabel} />
  </SummaryRow>
);

interface RangeButtonProps {
  readonly range: CalendarRange;
  readonly isChosen: boolean;
  readonly onChoose: (range: CalendarRange) => void;
}

const RangeButton = ({ range, isChosen, onChoose }: RangeButtonProps) => {
  const handleChoose = () => onChoose(range);
  const label = range === "recent" ? heatmap.recentLabel : String(range);
  const className = styles.rangeButton({ chosen: isChosen });
  return (
    <button type={BUTTON_TYPE} aria-pressed={isChosen} className={className} onClick={handleChoose}>
      {label}
    </button>
  );
};

export interface RangeChoiceProps {
  readonly years: readonly number[];
  readonly range: CalendarRange;
  readonly onChoose: (range: CalendarRange) => void;
}

/** The last twelve months or one calendar year; shown only once study spans more than one year. */
export const RangeChoice = ({ years, range, onChoose }: RangeChoiceProps) => {
  const ranges: readonly CalendarRange[] = ["recent", ...years];
  const renderRange = (choice: CalendarRange) => (
    <RangeButton key={choice} range={choice} isChosen={choice === range} onChoose={onChoose} />
  );
  const rangeButtons = map(ranges, renderRange);
  if (years.length === 0) return null;
  return <ChoiceGroup>{rangeButtons}</ChoiceGroup>;
};

interface LegendSquareProps {
  readonly level: LegendLevel;
}

const LegendSquare = ({ level }: LegendSquareProps) => {
  const squareClassName = styles.cell({ level, ...LEGEND_SQUARE_LOOK });
  const meaning = heatmap.legendLevels[level];
  return <span className={squareClassName} title={meaning} />;
};

const renderLegendSquare = (level: LegendLevel) => <LegendSquare key={level} level={level} />;
const LEGEND_SQUARES = map(LEGEND_LEVELS, renderLegendSquare);

/** From "Sedikit" to "Banyak", with the meaning of each square for those who hover it. */
export const HeatmapLegend = () => (
  <LegendRow>
    <LegendWord>{heatmap.legendLess}</LegendWord>
    {LEGEND_SQUARES}
    <LegendWord>{heatmap.legendMore}</LegendWord>
  </LegendRow>
);

interface DayDetailProps {
  readonly detail: string;
}

/** The chosen day in words, read aloud as it changes. */
export const DayDetail = ({ detail }: DayDetailProps) => <DetailLine>{detail}</DetailLine>;
