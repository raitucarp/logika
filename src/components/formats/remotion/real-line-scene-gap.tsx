"use client";

import { map, range, round } from "lodash-es";
import { interpolate } from "remotion";
import { CLAMP, grow } from "./prop-scene-kit-parts";
import { HUE, REAL_LINE_VIEW, Tag } from "./real-line-scene-kit";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import type { AxisTicksProps, FractionMarksProps, RenderFractionMarkInput } from "./real-line-scene-gap-types";
import * as Drawing from "@/components/ui/Drawing";

const LINE_Y = 168;
const X0 = 50;
const X1 = 830;
/** The ruler first shows [0, 3], then zooms to [1.395, 1.425] round the gap. */
const ZOOM = { from: 56, to: 74 };
/** Fractions shown in turn: members (p² < 2) below the line in teal, upper bounds (p² > 2) above it in gold, in two rows. */
const MARKS = [
  { numerator: 3, denominator: 1, at: 18, isBound: true, row: 0 },
  { numerator: 1, denominator: 1, at: 22, isBound: false, row: 0 },
  { numerator: 2, denominator: 1, at: 28, isBound: true, row: 0 },
  { numerator: 3, denominator: 2, at: 34, isBound: true, row: 1 },
  { numerator: 7, denominator: 5, at: 40, isBound: false, row: 0 },
  { numerator: 17, denominator: 12, at: 78, isBound: true, row: 0 },
  { numerator: 41, denominator: 29, at: 84, isBound: false, row: 0 },
  { numerator: 577, denominator: 408, at: 90, isBound: true, row: 1 },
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
  noLeastUpperBoundText: { x: 440, y: 300, color: HUE.gold, size: 18 },
} as const;

/** The ticks of the ruler at its present zoom. */
function AxisTicks({ xOf, high, low }: AxisTicksProps) {
  /** About 10 to 100 ticks at any zoom; whole numbers are labelled only on the wide ruler. */
  const step = 10 ** Math.floor(Math.log10((high - low) / 10));
  const ticks = range(Math.ceil(low / step - 1e-9), Math.floor(high / step + 1e-9) + 1);
  const renderAxisTick = (tick: number) => {
    const x = round(xOf(tick * step), 2);
    const isWhole = high - low > 1 && Math.abs(tick * step - Math.round(tick * step)) < 1e-9;
    const tickEnd = LINE_Y + (isWhole ? 18 : 11);
    const tickWidth = isWhole ? 2 : 1;
    const wholeTag = isWhole ? <Tag x={x} {...GAP_SCENE.wholeText} text={String(Math.round(tick * step))} /> : null;
    const tickGroupKey = `${step}-${tick}`;
    return (
      <g key={tickGroupKey}>
        <line x1={x} {...GAP_SCENE.tickLine} x2={x} y2={tickEnd} strokeWidth={tickWidth} />
        {wholeTag}
      </g>
    );
  };
  const axisTicks = map(ticks, renderAxisTick);
  return <>{axisTicks}</>;
}

/** The fractions, bounds above the line and members below it. */
function FractionMarks({ frame, low, high, xOf }: FractionMarksProps) {
  const renderFractionMark = ({ numerator, denominator, at, isBound, row }: RenderFractionMarkInput) => {
    const fraction = numerator / denominator;
    const on = grow(frame, at, at + 6);
    if (on <= 0 || fraction < low || fraction > high) return null;
    const x = round(xOf(fraction), 2);
    const y = isBound ? LINE_Y - 34 - row * 26 : LINE_Y + 62;
    const tone = isBound ? HUE.gold : HUE.teal;
    const markEnd = isBound ? y + 10 : y - 10;
    const markLabel = denominator === 1 ? String(numerator) : `${numerator}/${denominator}`;
    const markGroupKey = `${numerator}/${denominator}`;
    const markGroupOpacity = round(on, 2);
    return (
      <g key={markGroupKey} opacity={markGroupOpacity}>
        <line x1={x} {...GAP_SCENE.markStem} x2={x} y2={markEnd} stroke={tone} />
        <circle cx={x} {...GAP_SCENE.markDot} fill={tone} />
        <Tag x={x} y={y} text={markLabel} color={tone} {...GAP_SCENE.markText} />
      </g>
    );
  };
  const fractionMarks = map(MARKS, renderFractionMark);
  return <>{fractionMarks}</>;
}

/**
 * Babak 3: the rationals on the ruler. The set {p ∈ ℚ : p² < 2 or p < 0} runs in teal up to a gap, its upper
 * bounds in gold beyond it; 3, then Ne' Lai's shaves 2, 3/2, 17/12, 577/408 come ever closer to the gap as the ruler zooms in, yet
 * no fraction sits in the gap, so no bound is the least.
 */
export function GapScene({ frame, labels }: ActionProps) {
  const low = interpolate(frame, [ZOOM.from, ZOOM.to], [0, 1.395], CLAMP);
  const high = interpolate(frame, [ZOOM.from, ZOOM.to], [3, 1.425], CLAMP);
  const xOf = (number: number) => X0 + ((number - low) / (high - low)) * (X1 - X0);
  const gapX = round(xOf(Math.SQRT2), 2);
  const band = grow(frame, 4, 16);

  const negativeTextText = labels.negativeTag ?? "";
  const negativeTag = frame < ZOOM.from ? <Tag {...GAP_SCENE.negativeText} text={negativeTextText} /> : null;

  const setTextText = labels.setLine ?? "";
  const belowBandX2 = round(X0 + (gapX - 6 - X0) * band, 2);
  const aboveBandX2 = round(X1 - (X1 - gapX - 6) * band, 2);
  const gapTextText = labels.gapTag ?? "";
  const closingGroupOpacity = round(grow(frame, 94, 100), 2);
  const noLeastUpperBoundTextText = labels.noLubLine ?? "";
  return (
    <Drawing.Canvas viewBox={REAL_LINE_VIEW} style={FULL_SIZE}>
      <Tag {...GAP_SCENE.setText} text={setTextText} />
      <Drawing.Line {...GAP_SCENE.axis} />
      <Drawing.Line {...GAP_SCENE.belowBand} x2={belowBandX2} />
      <Drawing.Line {...GAP_SCENE.aboveBand} x2={aboveBandX2} />
      <AxisTicks xOf={xOf} high={high} low={low} />
      <Drawing.Circle cx={gapX} {...GAP_SCENE.gapRing} />
      <Tag x={gapX} {...GAP_SCENE.gapText} text={gapTextText} />
      {negativeTag}
      <FractionMarks frame={frame} low={low} high={high} xOf={xOf} />
      <Drawing.Group opacity={closingGroupOpacity}>
        <Tag {...GAP_SCENE.noLeastUpperBoundText} text={noLeastUpperBoundTextText} />
      </Drawing.Group>
    </Drawing.Canvas>
  );
}
