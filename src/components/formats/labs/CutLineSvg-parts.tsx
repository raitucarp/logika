"use client";

import React from "react";
import { map, round } from "lodash-es";
import { approximateReal } from "./cut-real";
import type { FractionSet, End, Interval } from "./cut-set";
import { wordInk } from "./word-ink";
import { PICTURE_ROLE } from "./lab-looks";

type EndIndex = 0 | 1;

export type CutTone = "water" | "gold" | "coral" | "slate";

export const TONE: Record<CutTone, string> = { water: "#2a9d8f", gold: "#d49a1f", coral: "#e0603f", slate: "#1f4f6b" };

const BAR = 10;

export const CUT_LINE_SVG = {
  subscript: { fontSize: 11, dy: 4 },
  openEnd: { r: 5.5, strokeWidth: 2.2, stroke: TONE.slate },
  bar: { height: BAR, rx: 4, fillOpacity: 0.75 },
  rowName: { x: 8, fontSize: 15, fontWeight: "bold" },
  rowRail: { stroke: "#8a7a66", strokeWidth: 1, strokeDasharray: "3 4" },
  leader: { strokeWidth: 1.2 },
  markTip: { stroke: "#3b2414", strokeWidth: 0.8 },
  markLabel: {
    textAnchor: "middle",
    fontSize: 13,
    fontWeight: "bold",
    strokeWidth: 4,
    paintOrder: "stroke",
    className: "stroke-[#f3ead8] dark:stroke-[#22201a]",
  },
  tickLine: { stroke: "#8a7a66", strokeWidth: 1.2 },
  tickLabel: { textAnchor: "middle", fontSize: 13, className: "fill-ink-muted" },
  drawing: { className: "block h-auto w-full", role: PICTURE_ROLE },
  axisLine: { stroke: "#8a7a66", strokeWidth: 1.2 },
} as const;

interface SetRowProps {
  readonly sub: string | undefined;
  readonly set: FractionSet;
  readonly X: (number: number) => number;
  readonly x0: number;
  readonly x1: number;
  readonly rowY: (index: number) => number;
  readonly rowIndex: number;
  readonly tone: CutTone;
  readonly name: string;
}

interface IntervalBarProps {
  readonly low: End | null;
  readonly X: (number: number) => number;
  readonly x0: number;
  readonly high: End | null;
  readonly x1: number;
  readonly rowY: (index: number) => number;
  readonly rowIndex: number;
  readonly tone: CutTone;
}

/** One interval: an arrow where it runs on, a dot where it ends. */
function IntervalBar({ low, X, x0, high, x1, rowY, rowIndex, tone }: IntervalBarProps) {
  const first = low ? X(approximateReal(low.at)) : x0;
  const second = high ? X(approximateReal(high.at)) : x1;
  const leftTipPath = `M${x0 - 8} ${rowY(rowIndex)} l9 -7 v14 z`;
  const leftArrow = !low ? <path d={leftTipPath} fill={TONE[tone]} /> : null;
  const rightTipPath = `M${x1 + 8} ${rowY(rowIndex)} l-9 -7 v14 z`;
  const rightArrow = !high ? <path d={rightTipPath} fill={TONE[tone]} /> : null;
  const renderEndDot = (end: End | null, endIndex: EndIndex) => {
    if (!end) return null;
    const endX = endIndex === 0 ? first : second;
    const endClassName = end.isClosed ? "" : "fill-[#f3ead8] dark:fill-[#22201a]";
    const endFill = end.isClosed ? TONE.slate : undefined;
    return (
      <circle
        key={endIndex}
        cx={endX}
        cy={rowY(rowIndex)}
        {...CUT_LINE_SVG.openEnd}
        className={endClassName}
        fill={endFill}
      />
    );
  };
  const endDots = map([low, high], renderEndDot);
  const bar = { x: first, y: rowY(rowIndex) - BAR / 2, width: Math.max(0, round(second - first, 2)) };
  return (
    <g>
      <rect {...bar} {...CUT_LINE_SVG.bar} fill={TONE[tone]} />
      {leftArrow}
      {rightArrow}
      {endDots}
    </g>
  );
}

/** One set: its name, its rail and its intervals. */
export function SetRow({ sub, set, X, x0, x1, rowY, rowIndex, tone, name }: SetRowProps) {
  const rowSub = sub ? <tspan {...CUT_LINE_SVG.subscript}>{sub}</tspan> : null;
  const renderIntervalMark = ({ low, high }: Interval, otherIndex: number) => (
    <IntervalBar
      key={otherIndex}
      low={low}
      X={X}
      x0={x0}
      high={high}
      x1={x1}
      rowY={rowY}
      rowIndex={rowIndex}
      tone={tone}
    />
  );
  const intervalMarks = map(set, renderIntervalMark);
  const rowNameY = rowY(rowIndex) + 5;
  return (
    <g>
      <text {...CUT_LINE_SVG.rowName} y={rowNameY} fill={wordInk(TONE[tone])}>
        {name}
        {rowSub}
      </text>
      <line x1={x0} y1={rowY(rowIndex)} x2={x1} y2={rowY(rowIndex)} {...CUT_LINE_SVG.rowRail} />
      {intervalMarks}
    </g>
  );
}
