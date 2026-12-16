"use client";

import React from "react";
import { clamp, map, round, slice, zip } from "lodash-es";
import { approx, decimalText, rulerWindow, shortText, sideOf, type Frac } from "./rln-gap-math";
import { useBoxWidth } from "./use-rln-width";

const H = 176;
const LINE_Y = 112;
const EDGE = 18;
const TONE = { inside: "#2a9d8f", negative: "#2a9d8f", bound: "#d49a1f", gap: "#8a7a66" };

interface RlnGapLineProps {
  zoom: number;
  cand: Frac | null;
  next: Frac | null;
  words: { candidate: string; improved: string; negative: string; decimalMark: string };
}

interface MarkerProps {
  x: number;
  row: number;
  text: string;
  tone: string;
  dashed?: boolean;
  width: number;
}

const place = ({ x, row, text, width }: MarkerProps) => {
  const off = x < EDGE ? -1 : x > width - EDGE ? 1 : 0;
  const at = clamp(x, EDGE, width - EDGE);
  const half = Math.min(width / 2 - 4, (text.length + 2) * 4.3);
  return { off, at: round(at, 2), tagX: round(clamp(at, half + 4, width - half - 4), 2), y: 24 + row * 30 };
};

/** A marker's pointer: a line down from its tag row and a triangle on the ruler (nothing when off the ruler). */
function MarkerPin(props: MarkerProps) {
  const { off, at, y } = place(props);
  if (off !== 0) return null;
  return (
    <g stroke={props.tone} strokeWidth={1.5}>
      <line x1={at} y1={y + 6} x2={at} y2={LINE_Y - 12} strokeDasharray={props.dashed ? "4 3" : undefined} />
      <path d={`M${round(at - 7, 2)} ${LINE_Y - 14} L${round(at + 7, 2)} ${LINE_Y - 14} L${at} ${LINE_Y - 3} Z`} fill={props.dashed ? "none" : props.tone} />
    </g>
  );
}

/** A marker's tag in its own row, pushed in from the edges, with a halo so a pointer passing behind it never crosses it. */
function MarkerTag(props: MarkerProps) {
  const { off, tagX, y } = place(props);
  const text = off < 0 ? `◀ ${props.text}` : off > 0 ? `${props.text} ▶` : props.text;
  return (
    <text x={tagX} y={y} textAnchor="middle" fontSize={14} fontWeight="bold" fill={props.tone} strokeWidth={5} paintOrder="stroke" className="stroke-[#f4e7cf] dark:stroke-[#2b2118]">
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
    f ? [{ x: xOf(approx(f)), row, text: `${word} ${shortText(f, words.decimalMark)}`, tone: TONE[sideOf(f)], dashed: row === 1, width }] : [];
  const markers = [...marker(cand, 0, words.candidate), ...marker(next, 1, words.improved)];

  return (
    <div ref={ref} className="w-full">
      <svg width={width} height={H} viewBox={`0 0 ${width} ${H}`} className="block text-ink" role="img">
        <line x1={0} y1={LINE_Y} x2={width} y2={LINE_Y} stroke="currentColor" strokeOpacity={0.35} strokeWidth={2} />
        {map(pairs, ([a, b]) => {
          if (!a || !b) return null;
          const mixed = a.side !== b.side;
          const x1 = round(xOf(a.value), 2);
          const x2 = round(xOf(b.value), 2);
          return mixed ? (
            <rect key={a.n} x={x1} y={LINE_Y - 7} width={round(x2 - x1, 2)} height={14} rx={3} fill="none" stroke={TONE.gap} strokeWidth={1.5} strokeDasharray="3 2" />
          ) : (
            <line key={a.n} x1={x1} y1={LINE_Y} x2={x2} y2={LINE_Y} stroke={TONE[a.side]} strokeWidth={5} strokeLinecap="round" />
          );
        })}
        {map(win.ticks, (t) => {
          const x = round(xOf(t.value), 2);
          const long = t.n % 10 === 0;
          const mid = t.n % 5 === 0;
          return (
            <g key={t.n}>
              <line x1={x} y1={LINE_Y + 4} x2={x} y2={LINE_Y + (long ? 18 : mid ? 13 : 9)} stroke={TONE[t.side]} strokeWidth={long ? 2 : 1.2} />
              {long && <text x={x} y={LINE_Y + 36} textAnchor="middle" fontSize={13} fontWeight="bold" fill="currentColor">{decimalText(t.n, t.digits, words.decimalMark)}</text>}
            </g>
          );
        })}
        {zoom === 0 && <text x={EDGE} y={H - 8} fontSize={13} fill={TONE.inside} fontWeight="bold">{words.negative}</text>}
        {map(markers, (m) => <MarkerPin key={m.row} {...m} />)}
        {map(markers, (m) => <MarkerTag key={m.row} {...m} />)}
      </svg>
    </div>
  );
}
