"use client";

import React from "react";
import { map, range, round } from "lodash-es";
import { interpolate } from "remotion";
import { CLAMP, grow } from "./prop-scene-kit-parts";
import { HUE, RLN_VIEW, Tag } from "./rln-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const LINE_Y = 168;
const X0 = 50;
const X1 = 830;
/** The ruler first shows [0, 3], then zooms to [1.395, 1.425] round the gap. */
const ZOOM = { from: 56, to: 74 };
/** Fractions shown in turn: members (p² < 2) below the line in teal, upper bounds (p² > 2) above it in gold, in two rows. */
const MARKS = [
  { p: 3, q: 1, at: 18, isBound: true, row: 0 },
  { p: 1, q: 1, at: 22, isBound: false, row: 0 },
  { p: 2, q: 1, at: 28, isBound: true, row: 0 },
  { p: 3, q: 2, at: 34, isBound: true, row: 1 },
  { p: 7, q: 5, at: 40, isBound: false, row: 0 },
  { p: 17, q: 12, at: 78, isBound: true, row: 0 },
  { p: 41, q: 29, at: 84, isBound: false, row: 0 },
  { p: 577, q: 408, at: 90, isBound: true, row: 1 },
];

const GAP_SCENE = {
  wholeText: { y: LINE_Y + 34, size: 15, color: HUE.muted },
  tickLine: { y1: LINE_Y + 6, stroke: HUE.ink, strokeOpacity: 0.7 },
  negativeText: { x: X0, y: LINE_Y - 22, color: HUE.teal, size: 15, anchor: "start" },
  markStem: { y1: LINE_Y, strokeWidth: 2 },
  markDot: { cy: LINE_Y, r: 5 },
  markText: { size: 17 },
  setText: { x: 440, y: 30, size: 19, color: HUE.ink },
  axis: { x1: X0, y1: LINE_Y, x2: X1, y2: LINE_Y, stroke: HUE.muted, strokeWidth: 2 },
  belowBand: { x1: X0, y1: LINE_Y, y2: LINE_Y, stroke: HUE.teal, strokeWidth: 7, strokeLinecap: "round" },
  aboveBand: { x1: X1, y1: LINE_Y, y2: LINE_Y, stroke: HUE.gold, strokeWidth: 7, strokeLinecap: "round" },
  gapRing: { cy: LINE_Y, r: 7, fill: HUE.night, stroke: HUE.ink, strokeWidth: 2, strokeDasharray: "3 2" },
  gapText: { y: LINE_Y + 92, size: 16 },
  noLubText: { x: 440, y: 300, color: HUE.gold, size: 18 },
} as const;

interface AxisTicksProps {
  readonly xOf: (v: number) => number;
  readonly hi: number;
  readonly lo: number;
}

/** The ticks of the ruler at its present zoom. */
function AxisTicks({ xOf, hi, lo }: AxisTicksProps) {
  /** About 10 to 100 ticks at any zoom; whole numbers are labelled only on the wide ruler. */
  const step = 10 ** Math.floor(Math.log10((hi - lo) / 10));
  const ticks = range(Math.ceil(lo / step - 1e-9), Math.floor(hi / step + 1e-9) + 1);
  const axisTicks = map(ticks, (k) => {
    const x = round(xOf(k * step), 2);
    const isWhole = hi - lo > 1 && Math.abs(k * step - Math.round(k * step)) < 1e-9;
    const tickEnd = LINE_Y + (isWhole ? 18 : 11);
    const tickWidth = isWhole ? 2 : 1;
    const wholeTag = isWhole ? <Tag x={x} {...GAP_SCENE.wholeText} text={String(Math.round(k * step))} /> : null;
    const tickGroupKey = `${step}-${k}`;
    return (
      <g key={tickGroupKey}>
        <line x1={x} {...GAP_SCENE.tickLine} x2={x} y2={tickEnd} strokeWidth={tickWidth} />
        {wholeTag}
      </g>
    );
  });
  return <>{axisTicks}</>;
}

interface FractionMarksProps {
  readonly frame: number;
  readonly lo: number;
  readonly hi: number;
  readonly xOf: (v: number) => number;
}

/** The fractions, bounds above the line and members below it. */
function FractionMarks({ frame, lo, hi, xOf }: FractionMarksProps) {
  const fractionMarks = map(MARKS, ({ p, q, at, isBound, row }) => {
    const v = p / q;
    const on = grow(frame, at, at + 6);
    if (on <= 0 || v < lo || v > hi) return null;
    const x = round(xOf(v), 2);
    const y = isBound ? LINE_Y - 34 - row * 26 : LINE_Y + 62;
    const tone = isBound ? HUE.gold : HUE.teal;
    const markEnd = isBound ? y + 10 : y - 10;
    const markLabel = q === 1 ? String(p) : `${p}/${q}`;
    const markGroupKey = `${p}/${q}`;
    const markGroupOpacity = round(on, 2);
    return (
      <g key={markGroupKey} opacity={markGroupOpacity}>
        <line x1={x} {...GAP_SCENE.markStem} x2={x} y2={markEnd} stroke={tone} />
        <circle cx={x} {...GAP_SCENE.markDot} fill={tone} />
        <Tag x={x} y={y} text={markLabel} color={tone} {...GAP_SCENE.markText} />
      </g>
    );
  });
  return <>{fractionMarks}</>;
}

/**
 * Babak 3: the rationals on the ruler. The set {p ∈ ℚ : p² < 2 or p < 0} runs in teal up to a gap, its upper
 * bounds in gold beyond it; 3, then Ne' Lai's shaves 2, 3/2, 17/12, 577/408 come ever closer to the gap as the ruler zooms in, yet
 * no fraction sits in the gap, so no bound is the least.
 */
export function GapScene({ frame, t }: ActProps) {
  const lo = interpolate(frame, [ZOOM.from, ZOOM.to], [0, 1.395], CLAMP);
  const hi = interpolate(frame, [ZOOM.from, ZOOM.to], [3, 1.425], CLAMP);
  const xOf = (v: number) => X0 + ((v - lo) / (hi - lo)) * (X1 - X0);
  const gapX = round(xOf(Math.SQRT2), 2);
  const band = grow(frame, 4, 16);

  const negativeTextText = t.negativeTag ?? "";
  const negativeTag = frame < ZOOM.from ? <Tag {...GAP_SCENE.negativeText} text={negativeTextText} /> : null;

  const setTextText = t.setLine ?? "";
  const belowBandX2 = round(X0 + (gapX - 6 - X0) * band, 2);
  const aboveBandX2 = round(X1 - (X1 - gapX - 6) * band, 2);
  const gapTextText = t.gapTag ?? "";
  const closingGroupOpacity = round(grow(frame, 94, 100), 2);
  const noLubTextText = t.noLubLine ?? "";
  return (
    <svg viewBox={RLN_VIEW} style={FULL_SIZE}>
      <Tag {...GAP_SCENE.setText} text={setTextText} />
      <line {...GAP_SCENE.axis} />
      <line {...GAP_SCENE.belowBand} x2={belowBandX2} />
      <line {...GAP_SCENE.aboveBand} x2={aboveBandX2} />
      <AxisTicks xOf={xOf} hi={hi} lo={lo} />
      <circle cx={gapX} {...GAP_SCENE.gapRing} />
      <Tag x={gapX} {...GAP_SCENE.gapText} text={gapTextText} />
      {negativeTag}
      <FractionMarks frame={frame} lo={lo} hi={hi} xOf={xOf} />
      <g opacity={closingGroupOpacity}>
        <Tag {...GAP_SCENE.noLubText} text={noLubTextText} />
      </g>
    </svg>
  );
}
