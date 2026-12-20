"use client";

import React from "react";
import { constant, map, round, slice, zip } from "lodash-es";
import { match } from "ts-pattern";
import { approximate, decimalText, rulerWindow, shortText, sideOf, type Fraction } from "./real-line-gap-math";
import { useBoxWidth } from "./use-real-line-width";
import { wordInk } from "./word-ink";
import { PICTURE_ROLE } from "./lab-looks";
import {
  VIEW_HEIGHT,
  LINE_Y,
  EDGE,
  TONE,
  type RealLineGapLineProps,
  type MarkerProps,
  MarkerPin,
  MarkerTag,
} from "./RealLineGapLine-parts";
import type { Side, tickAt } from "./real-line-gap-math";

interface CreatePairArcInput {
  numerator: number;
  value: number;
  side: Side;
  digits: number;
}

type TickAt = ReturnType<typeof tickAt>;

const REAL_LINE_GAP_LINE = {
  gapBox: {
    y: LINE_Y - 7,
    height: 14,
    rx: 3,
    fill: "none",
    stroke: TONE.gap,
    strokeWidth: 1.5,
    strokeDasharray: "3 2",
  },
  segment: { y1: LINE_Y, y2: LINE_Y, strokeWidth: 5, strokeLinecap: "round" },
  tickLabel: { y: LINE_Y + 36, textAnchor: "middle", fontSize: 13, fontWeight: "bold", fill: "currentColor" },
  tickLine: { y1: LINE_Y + 4 },
  negativeLabel: { x: EDGE, y: VIEW_HEIGHT - 8, fontSize: 13, fill: wordInk(TONE.inside), fontWeight: "bold" },
  frame: { className: "w-full" },
  drawing: { height: VIEW_HEIGHT, className: "block text-ink", role: PICTURE_ROLE },
  ruler: { x1: 0, y1: LINE_Y, y2: LINE_Y, stroke: "currentColor", strokeOpacity: 0.35, strokeWidth: 2 },
} as const;

/**
 * The bamboo ruler near √2: marks every 10^−(k+1), each coloured by its side (teal: p² < 2, a member; gold:
 * p² > 2, an upper bound), and between the last teal and the first gold mark a dashed gap that no zoom ever closes.
 */
export function RealLineGapLine({ zoom, candidate, next, words }: RealLineGapLineProps) {
  const { ref, width } = useBoxWidth<HTMLDivElement>(640);
  const win = rulerWindow(zoom);
  const xOf = (rulerValue: number) => EDGE + ((rulerValue - win.low) / (win.high - win.low)) * (width - 2 * EDGE);
  const pairs = zip(slice(win.ticks, 0, -1), slice(win.ticks, 1));
  const marker = (fraction: Fraction | null, row: number, word: string): MarkerProps[] =>
    fraction
      ? [
          {
            x: xOf(approximate(fraction)),
            row,
            text: `${word} ${shortText(fraction, words.decimalMark)}`,
            tone: TONE[sideOf(fraction)],
            isDashed: row === 1,
            width,
          },
        ]
      : [];
  const markers = [...marker(candidate, 0, words.candidate), ...marker(next, 1, words.improved)];
  const createPairArc = ([first, second]: [CreatePairArcInput | undefined, CreatePairArcInput | undefined]) => {
    if (!first || !second) return null;
    const isMixed = first.side !== second.side;
    const x1 = round(xOf(first.value), 2);
    const x2 = round(xOf(second.value), 2);
    const gapBoxWidth = round(x2 - x1, 2);
    return isMixed ? (
      <rect key={first.numerator} x={x1} {...REAL_LINE_GAP_LINE.gapBox} width={gapBoxWidth} />
    ) : (
      <line key={first.numerator} x1={x1} {...REAL_LINE_GAP_LINE.segment} x2={x2} stroke={TONE[first.side]} />
    );
  };

  const pairArcs = map(pairs, createPairArc);
  const renderTick = ({ value, numerator, digits, side }: TickAt) => {
    const x = round(xOf(value), 2);
    const isLong = numerator % 10 === 0;
    const isMiddle = numerator % 5 === 0;
    const tickLength = match({ isLong, isMiddle })
      .with({ isLong: true }, constant(18))
      .with({ isMiddle: true }, constant(13))
      .otherwise(constant(9));
    const tickEnd = LINE_Y + tickLength;
    const tickWidth = isLong ? 2 : 1.2;
    const tickLabel = isLong ? (
      <text x={x} {...REAL_LINE_GAP_LINE.tickLabel}>
        {decimalText(numerator, digits, words.decimalMark)}
      </text>
    ) : null;
    return (
      <g key={numerator}>
        <line x1={x} {...REAL_LINE_GAP_LINE.tickLine} x2={x} y2={tickEnd} stroke={TONE[side]} strokeWidth={tickWidth} />
        {tickLabel}
      </g>
    );
  };
  const tickMarks = map(win.ticks, renderTick);
  const negativeLabel = zoom === 0 ? <text {...REAL_LINE_GAP_LINE.negativeLabel}>{words.negative}</text> : null;
  const renderMarkerPin = (marker: MarkerProps) => <MarkerPin key={marker.row} {...marker} />;
  const markerPins = map(markers, renderMarkerPin);
  const renderMarkerTag = (marker: MarkerProps) => <MarkerTag key={marker.row} {...marker} />;
  const markerTags = map(markers, renderMarkerTag);
  const drawingViewBox = `0 0 ${width} ${VIEW_HEIGHT}`;
  return (
    <div ref={ref} {...REAL_LINE_GAP_LINE.frame}>
      <svg width={width} {...REAL_LINE_GAP_LINE.drawing} viewBox={drawingViewBox}>
        <line {...REAL_LINE_GAP_LINE.ruler} x2={width} />
        {pairArcs}
        {tickMarks}
        {negativeLabel}
        {markerPins}
        {markerTags}
      </svg>
    </div>
  );
}
