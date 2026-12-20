"use client";

import React from "react";
import { ceil, filter, floor, flatMap, map, max, min, range, round, sortBy } from "lodash-es";
import type { Frac } from "./cut-frac";
import { approxReal } from "./cut-real";
import { spreadLabels } from "./cut-mark-labels";
import type { QSet } from "./cut-set";
import { useCutWidth } from "./use-cut-width";
import { wordInk } from "./word-ink";
import { type CutTone, TONE, CUT_LINE_SVG, SetRow } from "./CutLineSvg-parts";

export interface CutRow {
  readonly name: string;
  /** Subscript after the name, e.g. ℝ in 1/2_ℝ. */
  readonly sub?: string;
  readonly set: QSet;
  readonly tone: CutTone;
}

/** A labelled fraction on one row. */
export interface CutMark {
  readonly row: number;
  readonly at: Frac;
  readonly text: string;
  readonly tone: CutTone;
}

const NAME_W = 64;

const ROW_H = 60;

const TOP = 6;

const AXIS_H = 30;

/** Label baselines above the row line: on its mark, and lifted (with a leader) when moved aside for a neighbour. */
const LABEL_Y = { near: 21, lifted: 30 };

/** The window of the line: one whole unit beyond every finite end and mark, at least four units wide. */
function windowOf(rows: readonly CutRow[], marks: CutMark[]) {
  const ends = flatMap(rows, ({ set }) => flatMap(set, ({ lo, hi }) => flatMap([lo, hi], (e) => (e ? [approxReal(e.at)] : []))));
  const all = [...ends, ...map(marks, ({ at }) => at.p / at.q)];
  const lo = floor(min(all) ?? 0) - 1;
  const hi = Math.max(ceil(max(all) ?? 0) + 1, lo + 4);
  return { lo, hi };
}

interface AxisTickProps {
  readonly v: number;
  readonly X: (v: number) => number;
  readonly H: number;
}

/** One tick of the number line, with a true minus sign. */
function AxisTick({ v, X, H }: AxisTickProps) {
  const tickText = v < 0 ? `−${-v}` : String(v);
  const tickLine = { x1: X(v), y1: H - AXIS_H + 2, x2: X(v), y2: H - AXIS_H + 10 };
  const tickLabelY = H - 6;
  return (
    <g>
      <line {...tickLine} {...CUT_LINE_SVG.tickLine} />
      <text x={X(v)} y={tickLabelY} {...CUT_LINE_SVG.tickLabel}>
        {tickText}
      </text>
    </g>
  );
}

interface MarkPinProps {
  readonly x: number;
  readonly rowY: (i: number) => number;
  readonly row: number;
  readonly lx: number;
  readonly isLifted: boolean;
  readonly tone: CutTone;
  readonly text: string;
}

/** One labelled fraction, its name moved aside when a neighbour is close. */
function MarkPin({ x, rowY, row, lx, isLifted, tone, text }: MarkPinProps) {
  const leader = { x1: x, y1: rowY(row) - 17, x2: lx, y2: rowY(row) - LABEL_Y.lifted + 3 };
  const pinStem = isLifted ? <line {...leader} stroke={TONE[tone]} {...CUT_LINE_SVG.leader} /> : null;
  const labelY = rowY(row) - (isLifted ? LABEL_Y.lifted : LABEL_Y.near);
  const markTipPath = `M${x} ${rowY(row) - 8} l-5 -8 h10 z`;
  return (
    <g>
      <path d={markTipPath} fill={TONE[tone]} {...CUT_LINE_SVG.markTip} />
      {pinStem}
      <text x={lx} y={labelY} {...CUT_LINE_SVG.markLabel} fill={wordInk(TONE[tone])}>
        {text}
      </text>
    </g>
  );
}

/** Sets of fractions as bars on a number line, one row each: hollow dots for ends left out, arrows for endless ends. */
export function CutLineSvg({ rows, marks }: { readonly rows: readonly CutRow[]; readonly marks: CutMark[] }) {
  const { ref, width } = useCutWidth<HTMLDivElement>(560);
  const w = Math.max(300, width);
  const { lo, hi } = windowOf(rows, marks);
  const x0 = NAME_W + 12;
  const x1 = w - 16;
  const X = (v: number) => round(x0 + ((Math.min(hi + 0.3, Math.max(lo - 0.3, v)) - lo) / (hi - lo)) * (x1 - x0), 2);
  const H = TOP + rows.length * ROW_H + AXIS_H;
  const step = (x1 - x0) / (hi - lo) >= 34 ? 1 : 2;
  const rowY = (i: number) => TOP + i * ROW_H + ROW_H - 16;
  const placed = flatMap(range(rows.length), (i) =>
    spreadLabels(
      map(
        sortBy(
          filter(marks, ({ row }) => row === i),
          ({ at }) => at.p / at.q,
        ),
        (m) => ({ ...m, x: X(m.at.p / m.at.q) }),
      ),
      2,
      w - 2,
    ),
  );

  const rowLines = map(rows, ({ sub, set, tone, name }, i) => {
    const rowKey = `row-${i}`;
    return <SetRow key={rowKey} sub={sub} set={set} X={X} x0={x0} x1={x1} rowY={rowY} i={i} tone={tone} name={name} />;
  });
  const pinMarks = map(placed, ({ isLifted, x, row, lx, tone, text }, k) => {
    const markKey = `mark-${k}`;
    return <MarkPin key={markKey} x={x} rowY={rowY} row={row} lx={lx} isLifted={isLifted} tone={tone} text={text} />;
  });
  const axisTicks = map(range(lo, hi + 1, step), (v) => {
    const tickKey = `tick-${v}`;
    return <AxisTick key={tickKey} v={v} X={X} H={H} />;
  });
  const drawingViewBox = `0 0 ${w} ${H}`;
  const axisLine = { x1: x0, y1: H - AXIS_H + 6, x2: x1, y2: H - AXIS_H + 6 };
  return (
    <div ref={ref}>
      <svg viewBox={drawingViewBox} width={w} height={H} {...CUT_LINE_SVG.drawing}>
        {rowLines}
        {pinMarks}
        <line {...axisLine} {...CUT_LINE_SVG.axisLine} />
        {axisTicks}
      </svg>
    </div>
  );
}
