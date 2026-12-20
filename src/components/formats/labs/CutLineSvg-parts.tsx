"use client";

import React from "react";
import { map, round } from "lodash-es";
import { approxReal } from "./cut-real";
import type { QSet, End } from "./cut-set";
import { wordInk } from "./word-ink";
import { PICTURE_ROLE } from "./lab-looks";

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
  readonly set: QSet;
  readonly X: (v: number) => number;
  readonly x0: number;
  readonly x1: number;
  readonly rowY: (i: number) => number;
  readonly i: number;
  readonly tone: CutTone;
  readonly name: string;
}

interface IntervalBarProps {
  readonly lo: End | null;
  readonly X: (v: number) => number;
  readonly x0: number;
  readonly hi: End | null;
  readonly x1: number;
  readonly rowY: (i: number) => number;
  readonly i: number;
  readonly tone: CutTone;
}

/** One interval: an arrow where it runs on, a dot where it ends. */
function IntervalBar({ lo, X, x0, hi, x1, rowY, i, tone }: IntervalBarProps) {
  const a = lo ? X(approxReal(lo.at)) : x0;
  const b = hi ? X(approxReal(hi.at)) : x1;
  const leftTipPath = `M${x0 - 8} ${rowY(i)} l9 -7 v14 z`;
  const leftArrow = !lo ? <path d={leftTipPath} fill={TONE[tone]} /> : null;
  const rightTipPath = `M${x1 + 8} ${rowY(i)} l-9 -7 v14 z`;
  const rightArrow = !hi ? <path d={rightTipPath} fill={TONE[tone]} /> : null;
  const endDots = map([lo, hi], (e, s) => {
    if (!e) return null;
    const endX = s === 0 ? a : b;
    const endClassName = e.isClosed ? "" : "fill-[#f3ead8] dark:fill-[#22201a]";
    const endFill = e.isClosed ? TONE.slate : undefined;
    return <circle key={s} cx={endX} cy={rowY(i)} {...CUT_LINE_SVG.openEnd} className={endClassName} fill={endFill} />;
  });
  const bar = { x: a, y: rowY(i) - BAR / 2, width: Math.max(0, round(b - a, 2)) };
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
export function SetRow({ sub, set, X, x0, x1, rowY, i, tone, name }: SetRowProps) {
  const rowSub = sub ? <tspan {...CUT_LINE_SVG.subscript}>{sub}</tspan> : null;
  const intervalMarks = map(set, ({ lo, hi }, k) => (
    <IntervalBar key={k} lo={lo} X={X} x0={x0} hi={hi} x1={x1} rowY={rowY} i={i} tone={tone} />
  ));
  const rowNameY = rowY(i) + 5;
  return (
    <g>
      <text {...CUT_LINE_SVG.rowName} y={rowNameY} fill={wordInk(TONE[tone])}>
        {name}
        {rowSub}
      </text>
      <line x1={x0} y1={rowY(i)} x2={x1} y2={rowY(i)} {...CUT_LINE_SVG.rowRail} />
      {intervalMarks}
    </g>
  );
}
