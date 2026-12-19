"use client";

import React from "react";
import { clamp, map, round, slice, zip } from "lodash-es";
import { match } from "ts-pattern";
import { approx, decimalText, rulerWindow, shortText, sideOf, type Frac } from "./rln-gap-math";
import { useBoxWidth } from "./use-rln-width";
import { wordInk } from "./word-ink";

const H = 176;
const LINE_Y = 112;
const EDGE = 18;
const TONE = { inside: "#2a9d8f", negative: "#2a9d8f", bound: "#d49a1f", gap: "#8a7a66" };

interface RlnGapLineProps {
  readonly zoom: number;
  readonly cand: Frac | null;
  readonly next: Frac | null;
  readonly words: { candidate: string; improved: string; negative: string; decimalMark: string };
}

interface MarkerProps {
  readonly x: number;
  readonly row: number;
  readonly text: string;
  readonly tone: string;
  readonly isDashed?: boolean;
  readonly width: number;
}

const place = ({ x, row, text, width }: MarkerProps) => {
  const off = match(x)
    .when((v) => v < EDGE, () => -1)
    .when((v) => v > width - EDGE, () => 1)
    .otherwise(() => 0);
  const at = clamp(x, EDGE, width - EDGE);
  const half = Math.min(width / 2 - 4, (text.length + 2) * 4.3);
  return { off, at: round(at, 2), tagX: round(clamp(at, half + 4, width - half - 4), 2), y: 24 + row * 30 };
};

/** A marker's pointer: a line down from its tag row and a triangle on the ruler (nothing when off the ruler). */
function MarkerPin(props: MarkerProps) {
  const { off, at, y } = place(props);
  if (off !== 0) return null;
  const pinDash = props.isDashed ? "4 3" : undefined;
  const pinFill = props.isDashed ? "none" : props.tone;
  return (
    <g stroke={props.tone} strokeWidth={1.5}>
      <line x1={at} y1={y + 6} x2={at} y2={LINE_Y - 12} strokeDasharray={pinDash} />
      <path d={`M${round(at - 7, 2)} ${LINE_Y - 14} L${round(at + 7, 2)} ${LINE_Y - 14} L${at} ${LINE_Y - 3} Z`} fill={pinFill} />
    </g>
  );
}

/** A marker's tag in its own row, pushed in from the edges, with a halo so a pointer passing behind it never crosses it. */
function MarkerTag(props: MarkerProps) {
  const { off, tagX, y } = place(props);
  const text = match(off)
    .with(-1, () => `◀ ${props.text}`)
    .with(1, () => `${props.text} ▶`)
    .otherwise(() => props.text);
  return (
    <text x={tagX} y={y} textAnchor="middle" fontSize={14} fontWeight="bold" fill={wordInk(props.tone)} strokeWidth={5} paintOrder="stroke" className="stroke-[#f4e7cf] dark:stroke-[#2b2118]">
      {text}
    </text>
  );
}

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
    f ? [{ x: xOf(approx(f)), row, text: `${word} ${shortText(f, words.decimalMark)}`, tone: TONE[sideOf(f)], isDashed: row === 1, width }] : [];
  const markers = [...marker(cand, 0, words.candidate), ...marker(next, 1, words.improved)];

  const pairArcs = map(pairs, ([a, b]) => {
    if (!a || !b) return null;
    const isMixed = a.side !== b.side;
    const x1 = round(xOf(a.value), 2);
    const x2 = round(xOf(b.value), 2);
    return isMixed ? (
      <rect key={a.n} x={x1} y={LINE_Y - 7} width={round(x2 - x1, 2)} height={14} rx={3} fill="none" stroke={TONE.gap} strokeWidth={1.5} strokeDasharray="3 2" />
    ) : (
      <line key={a.n} x1={x1} y1={LINE_Y} x2={x2} y2={LINE_Y} stroke={TONE[a.side]} strokeWidth={5} strokeLinecap="round" />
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
    const tickLabel = isLong ? <text x={x} y={LINE_Y + 36} textAnchor="middle" fontSize={13} fontWeight="bold" fill="currentColor">{decimalText(n, digits, words.decimalMark)}</text> : null;
    return (
      <g key={n}>
        <line x1={x} y1={LINE_Y + 4} x2={x} y2={tickEnd} stroke={TONE[side]} strokeWidth={tickWidth} />
        {tickLabel}
      </g>
    );
  });
  const negativeLabel = zoom === 0 ? <text x={EDGE} y={H - 8} fontSize={13} fill={wordInk(TONE.inside)} fontWeight="bold">{words.negative}</text> : null;
  const markerPins = map(markers, (m) => <MarkerPin key={m.row} {...m} />);
  const markerTags = map(markers, (m) => <MarkerTag key={m.row} {...m} />);
  return (
    <div ref={ref} className="w-full">
      <svg width={width} height={H} viewBox={`0 0 ${width} ${H}`} className="block text-ink" role="img">
        <line x1={0} y1={LINE_Y} x2={width} y2={LINE_Y} stroke="currentColor" strokeOpacity={0.35} strokeWidth={2} />
        {pairArcs}
        {tickMarks}
        {negativeLabel}
        {markerPins}
        {markerTags}
      </svg>
    </div>
  );
}
