"use client";

import React from "react";
import { map, range } from "lodash-es";
import { TONE_HEX, grow, type SceneTone } from "./prop-scene-kit";
import { Stamp } from "./tre-scene-kit";
import { FNB_VIEW } from "./fnb-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const HOP_TONES: SceneTone[] = ["teal", "coral", "gold"];
const LINE_Y = 190;
const xOf = (n: number) => 120 + n * 92;

/** An arc above (lift > 0) or below the number line from m to n, drawn up to progress p. */
function Hop({ from, to, lift, tone, p, isDashed = false }: { readonly from: number; readonly to: number; readonly lift: number; readonly tone: SceneTone; readonly p: number; readonly isDashed?: boolean }) {
  const [x1, x2] = [xOf(from), xOf(to)];
  const y = lift > 0 ? LINE_Y - 20 : LINE_Y + 20;
  const hopPath = `M${x1} ${y} Q${(x1 + x2) / 2} ${y - lift} ${x2 + (x2 > x1 ? -6 : 6)} ${y}`;
  const hopDash = isDashed ? "0.03 0.02" : "1";
  const hopDashOffset = isDashed ? 0 : 1 - p;
  const hopOpacity = isDashed ? p : 1;
  const hopHead = p > 0.96 ? `url(#fnb-same-${tone})` : undefined;
  return (
    <path
      d={hopPath}
      pathLength={1}
      fill="none"
      stroke={TONE_HEX[tone]}
      strokeWidth={3}
      strokeDasharray={hopDash}
      strokeDashoffset={hopDashOffset}
      opacity={hopOpacity}
      markerEnd={hopHead}
    />
  );
}

/** Babak 3: f(x) = x + 1 hops one step; g(x) = x + 2 − 1 hops two and back one. Same landing everywhere, so f = g; 0 is never reached. */
export function SameScene({ frame, t }: ActProps) {
  const zeroP = grow(frame, 80, 90);
  const legend: { text?: string; tone: SceneTone; p: number; y: number }[] = [
    { text: t.fTitle, tone: "teal", p: grow(frame, 2, 10), y: 40 },
    { text: t.gTitle, tone: "gold", p: grow(frame, 38, 46), y: 68 },
  ];
  const arrowHeads = map(HOP_TONES, (tone) => (
    <marker key={tone} id={`fnb-same-${tone}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 z" fill={TONE_HEX[tone]} />
    </marker>
  ));
  const successorHops = map(range(0, 7), (n) => (
    <Hop key={`f${n}`} from={n} to={n + 1} lift={46} tone="teal" p={grow(frame, 4 + n * 4, 14 + n * 4)} />
  ));
  const doubleHops = map(range(0, 5), (n) => (
    <g key={`g${n}`}>
      <Hop from={n} to={n + 2} lift={96} tone="gold" isDashed p={grow(frame, 40 + n * 5, 50 + n * 5)} />
      <Hop from={n + 2} to={n + 1} lift={-40} tone="coral" p={grow(frame, 46 + n * 5, 56 + n * 5)} />
    </g>
  ));
  const numberDots = map(range(0, 8), (n) => (
    <g key={n}>
      <circle cx={xOf(n)} cy={LINE_Y} r={20} fill="#13202e" stroke={TONE_HEX.teal} strokeWidth="3" />
      <text x={xOf(n)} y={LINE_Y + 7} textAnchor="middle" fill={TONE_HEX.base} fontSize="19" fontWeight="bold">{n}</text>
    </g>
  ));
  const legendLines = map(legend, ({ y, tone, p, text }) => (
    <text key={y} x={30} y={y} fill={TONE_HEX[tone]} fontSize="17" fontWeight="bold" opacity={p}>{text}</text>
  ));
  return (
    <svg viewBox={FNB_VIEW} style={FULL_SIZE}>
      <defs>
        {arrowHeads}
      </defs>
      <path d={`M${xOf(-0.6)} ${LINE_Y} H${xOf(7.6)}`} stroke="rgba(246,240,228,0.5)" strokeWidth="2" />
      {successorHops}
      {doubleHops}
      {numberDots}
      <circle cx={xOf(0)} cy={LINE_Y} r={29} fill="none" stroke={TONE_HEX.gold} strokeWidth="2.5" strokeDasharray="5 4" opacity={zeroP} />
      <text x={xOf(0)} y={LINE_Y + 62} textAnchor="middle" fill={TONE_HEX.gold} fontSize="15" opacity={zeroP}>{t.zeroNote}</text>
      {legendLines}
      <Stamp x={610} y={300} width={200} text={t.sameStamp} tone="teal" p={grow(frame, 92, 102)} />
    </svg>
  );
}
