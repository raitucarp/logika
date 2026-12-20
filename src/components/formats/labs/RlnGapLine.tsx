"use client";

import React from "react";
import { map, round, slice, zip } from "lodash-es";
import { match } from "ts-pattern";
import { approx, decimalText, rulerWindow, shortText, sideOf, type Frac } from "./rln-gap-math";
import { useBoxWidth } from "./use-rln-width";
import { wordInk } from "./word-ink";
import { PICTURE_ROLE } from "./lab-looks";
import { H, LINE_Y, EDGE, TONE, type RlnGapLineProps, type MarkerProps, MarkerPin, MarkerTag } from "./RlnGapLine-parts";

const RLN_GAP_LINE = {
  gapBox: { y: LINE_Y - 7, height: 14, rx: 3, fill: "none", stroke: TONE.gap, strokeWidth: 1.5, strokeDasharray: "3 2" },
  segment: { y1: LINE_Y, y2: LINE_Y, strokeWidth: 5, strokeLinecap: "round" },
  tickLabel: { y: LINE_Y + 36, textAnchor: "middle", fontSize: 13, fontWeight: "bold", fill: "currentColor" },
  tickLine: { y1: LINE_Y + 4 },
  negativeLabel: { x: EDGE, y: H - 8, fontSize: 13, fill: wordInk(TONE.inside), fontWeight: "bold" },
  frame: { className: "w-full" },
  drawing: { height: H, className: "block text-ink", role: PICTURE_ROLE },
  ruler: { x1: 0, y1: LINE_Y, y2: LINE_Y, stroke: "currentColor", strokeOpacity: 0.35, strokeWidth: 2 },
} as const;

/**
 * The bamboo ruler near √2: marks every 10^−(k+1), each coloured by its side (teal: p² < 2, a member; gold:
 * p² > 2, an upper bound), and between the last teal and the first gold mark a dashed gap that no zoom ever closes.
 */
export function RlnGapLine({ zoom, cand, next, words }: RlnGapLineProps) {
  const { ref, width } = useBoxWidth<HTMLDivElement>(640);
  const win = rulerWindow(zoom);
  const xOf = (v: number) => EDGE + ((v - win.lo) / (win.hi - win.lo)) * (width - 2 * EDGE);
  const pairs = zip(slice(win.ticks, 0, -1), slice(win.ticks, 1));
  const marker = (f: Frac | null, row: number, word: string): MarkerProps[] =>
    f
      ? [{ x: xOf(approx(f)), row, text: `${word} ${shortText(f, words.decimalMark)}`, tone: TONE[sideOf(f)], isDashed: row === 1, width }]
      : [];
  const markers = [...marker(cand, 0, words.candidate), ...marker(next, 1, words.improved)];

  const pairArcs = map(pairs, ([a, b]) => {
    if (!a || !b) return null;
    const isMixed = a.side !== b.side;
    const x1 = round(xOf(a.value), 2);
    const x2 = round(xOf(b.value), 2);
    const gapBoxWidth = round(x2 - x1, 2);
    return isMixed ? (
      <rect key={a.n} x={x1} {...RLN_GAP_LINE.gapBox} width={gapBoxWidth} />
    ) : (
      <line key={a.n} x1={x1} {...RLN_GAP_LINE.segment} x2={x2} stroke={TONE[a.side]} />
    );
  });
  const tickMarks = map(win.ticks, ({ value, n, digits, side }) => {
    const x = round(xOf(value), 2);
    const isLong = n % 10 === 0;
    const isMiddle = n % 5 === 0;
    const tickLength = match({ isLong, isMiddle })
      .with({ isLong: true }, () => 18)
      .with({ isMiddle: true }, () => 13)
      .otherwise(() => 9);
    const tickEnd = LINE_Y + tickLength;
    const tickWidth = isLong ? 2 : 1.2;
    const tickLabel = isLong ? (
      <text x={x} {...RLN_GAP_LINE.tickLabel}>
        {decimalText(n, digits, words.decimalMark)}
      </text>
    ) : null;
    return (
      <g key={n}>
        <line x1={x} {...RLN_GAP_LINE.tickLine} x2={x} y2={tickEnd} stroke={TONE[side]} strokeWidth={tickWidth} />
        {tickLabel}
      </g>
    );
  });
  const negativeLabel = zoom === 0 ? <text {...RLN_GAP_LINE.negativeLabel}>{words.negative}</text> : null;
  const markerPins = map(markers, (m) => <MarkerPin key={m.row} {...m} />);
  const markerTags = map(markers, (m) => <MarkerTag key={m.row} {...m} />);
  const drawingViewBox = `0 0 ${width} ${H}`;
  return (
    <div ref={ref} {...RLN_GAP_LINE.frame}>
      <svg width={width} {...RLN_GAP_LINE.drawing} viewBox={drawingViewBox}>
        <line {...RLN_GAP_LINE.ruler} x2={width} />
        {pairArcs}
        {tickMarks}
        {negativeLabel}
        {markerPins}
        {markerTags}
      </svg>
    </div>
  );
}
