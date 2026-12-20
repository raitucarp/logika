"use client";

import { ceil, filter, floor, flatMap, map, max, min, range, round, sortBy } from "lodash-es";
import type { Fraction } from "./cut-fraction";
import { approximateReal } from "./cut-real";
import { spreadLabels } from "./cut-mark-labels";
import type { FractionSet, Interval, End } from "./cut-set";
import { useCutWidth } from "./use-cut-width";
import { type CutTone, CUT_LINE_SVG, SetRow } from "./CutLineSvg-parts";
import type { Labelled } from "./cut-mark-labels";
import { AXIS_HEIGHT, AxisTick, MarkPin } from "./cut-line-svg-parts";

interface RenderPinMarkInput {
  x: number;
  row: number;
  at: Fraction;
  text: string;
  tone: CutTone;
}

export interface CutRow {
  readonly name: string;
  /** Subscript after the name, e.g. ℝ in 1/2_ℝ. */
  readonly sub?: string;
  readonly set: FractionSet;
  readonly tone: CutTone;
}

/** A labelled fraction on one row. */
export interface CutMark {
  readonly row: number;
  readonly at: Fraction;
  readonly text: string;
  readonly tone: CutTone;
}

const NAME_WIDTH = 64;

const ROW_HEIGHT = 60;

const TOP = 6;

const readEndValue = (end: End | null) => (end ? [approximateReal(end.at)] : []);
const collectIntervalEnds = ({ low, high }: Interval) => flatMap([low, high], readEndValue);
const collectRowEnds = ({ set }: CutRow) => flatMap(set, collectIntervalEnds);
const readMarkValue = ({ at }: CutMark) => at.numerator / at.denominator;

/** The window of the line: one whole unit beyond every finite end and mark, at least four units wide. */
function windowOf(rows: readonly CutRow[], marks: CutMark[]) {
  const ends = flatMap(rows, collectRowEnds);
  const all = [...ends, ...map(marks, readMarkValue)];
  const low = floor(min(all) ?? 0) - 1;
  const high = Math.max(ceil(max(all) ?? 0) + 1, low + 4);
  return { low, high };
}

interface CutLineSvgProps {
  readonly rows: readonly CutRow[];
  readonly marks: CutMark[];
}

/** Sets of fractions as bars on a number line, one row each: hollow dots for ends left out, arrows for endless ends. */
export function CutLineSvg({ rows, marks }: CutLineSvgProps) {
  const { ref, width } = useCutWidth<HTMLDivElement>(560);
  const otherWidth = Math.max(300, width);
  const { low, high } = windowOf(rows, marks);
  const x0 = NAME_WIDTH + 12;
  const x1 = otherWidth - 16;
  const X = (number: number) =>
    round(x0 + ((Math.min(high + 0.3, Math.max(low - 0.3, number)) - low) / (high - low)) * (x1 - x0), 2);
  const height = TOP + rows.length * ROW_HEIGHT + AXIS_HEIGHT;
  const step = (x1 - x0) / (high - low) >= 34 ? 1 : 2;
  const rowY = (index: number) => TOP + index * ROW_HEIGHT + ROW_HEIGHT - 16;
  const placeRowLabels = (index: number) => {
    const isRowOfIndex = ({ row }: CutMark) => row === index;
    const placeMark = (mark: CutMark) => ({ ...mark, x: X(mark.at.numerator / mark.at.denominator) });
    return spreadLabels(map(sortBy(filter(marks, isRowOfIndex), readMarkValue), placeMark), 2, otherWidth - 2);
  };
  const placed = flatMap(range(rows.length), placeRowLabels);
  const renderRowLine = ({ sub, set, tone, name }: CutRow, index: number) => {
    const rowKey = `row-${index}`;
    return (
      <SetRow
        key={rowKey}
        sub={sub}
        set={set}
        X={X}
        x0={x0}
        x1={x1}
        rowY={rowY}
        rowIndex={index}
        tone={tone}
        name={name}
      />
    );
  };

  const rowLines = map(rows, renderRowLine);
  const renderPinMark = ({ isLifted, x, row, labelX, tone, text }: Labelled<RenderPinMarkInput>, index: number) => {
    const markKey = `mark-${index}`;
    return (
      <MarkPin key={markKey} x={x} rowY={rowY} row={row} labelX={labelX} isLifted={isLifted} tone={tone} text={text} />
    );
  };
  const pinMarks = map(placed, renderPinMark);
  const renderAxisTick = (index: number) => {
    const tickKey = `tick-${index}`;
    return <AxisTick key={tickKey} tickValue={index} X={X} height={height} />;
  };
  const axisTicks = map(range(low, high + 1, step), renderAxisTick);
  const drawingViewBox = `0 0 ${otherWidth} ${height}`;
  const axisLine = { x1: x0, y1: height - AXIS_HEIGHT + 6, x2: x1, y2: height - AXIS_HEIGHT + 6 };
  return (
    <div ref={ref}>
      <svg viewBox={drawingViewBox} width={otherWidth} height={height} {...CUT_LINE_SVG.drawing}>
        {rowLines}
        {pinMarks}
        <line {...axisLine} {...CUT_LINE_SVG.axisLine} />
        {axisTicks}
      </svg>
    </div>
  );
}
