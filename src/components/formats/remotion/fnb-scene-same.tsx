"use client";

import React from "react";
import { map, range } from "lodash-es";
import { ArrowheadMarker } from "./ArrowheadMarker";
import { TONE_HEX, grow, type SceneTone } from "./prop-scene-kit-parts";
import { Stamp } from "./tre-scene-kit";
import { FNB_VIEW } from "./fnb-scene-kit-parts";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const HOP_TONES: SceneTone[] = ["teal", "coral", "gold"];
const LINE_Y = 190;
const xOf = (n: number) => 120 + n * 92;

const HOP_HOP_LINE = { pathLength: 1, fill: "none", strokeWidth: 3 } as const;

/** An arc above (lift > 0) or below the number line from m to n, drawn up to progress p. */
function Hop({
  from,
  to,
  lift,
  tone,
  p,
  isDashed = false,
}: {
  readonly from: number;
  readonly to: number;
  readonly lift: number;
  readonly tone: SceneTone;
  readonly p: number;
  readonly isDashed?: boolean;
}) {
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
      {...HOP_HOP_LINE}
      stroke={TONE_HEX[tone]}
      strokeDasharray={hopDash}
      strokeDashoffset={hopDashOffset}
      opacity={hopOpacity}
      markerEnd={hopHead}
    />
  );
}

const SAME_SCENE = {
  successorHop: { lift: 46, tone: "teal" },
  forwardHop: { lift: 96, tone: "gold", isDashed: true },
  backHop: { lift: -40, tone: "coral" },
  numberDot: { cy: LINE_Y, r: 20, fill: "#13202e", stroke: TONE_HEX.teal, strokeWidth: "3" },
  numberText: { y: LINE_Y + 7, textAnchor: "middle", fill: TONE_HEX.base, fontSize: "19", fontWeight: "bold" },
  legendText: { x: 30, fontSize: "17", fontWeight: "bold" },
  numberLine: { d: `M${xOf(-0.6)} ${LINE_Y} H${xOf(7.6)}`, stroke: "rgba(246,240,228,0.5)", strokeWidth: "2" },
  zeroRing: { cx: xOf(0), cy: LINE_Y, r: 29, fill: "none", stroke: TONE_HEX.gold, strokeWidth: "2.5", strokeDasharray: "5 4" },
  zeroText: { x: xOf(0), y: LINE_Y + 62, textAnchor: "middle", fill: TONE_HEX.gold, fontSize: "15" },
  sameStamp: { x: 610, y: 300, width: 200, tone: "teal" },
} as const;

/** Babak 3: f(x) = x + 1 hops one step; g(x) = x + 2 − 1 hops two and back one. Same landing everywhere, so f = g; 0 is never reached. */
export function SameScene({ frame, t }: ActProps) {
  const zeroP = grow(frame, 80, 90);
  const legend: { text?: string; tone: SceneTone; p: number; y: number }[] = [
    { text: t.fTitle, tone: "teal", p: grow(frame, 2, 10), y: 40 },
    { text: t.gTitle, tone: "gold", p: grow(frame, 38, 46), y: 68 },
  ];
  const arrowHeads = map(HOP_TONES, (tone) => {
    const arrowheadId = `fnb-same-${tone}`;
    return <ArrowheadMarker key={tone} id={arrowheadId} color={TONE_HEX[tone]} />;
  });
  const successorHops = map(range(0, 7), (n) => {
    const successorHopKey = `f${n}`;
    const successorHop = { to: n + 1, p: grow(frame, 4 + n * 4, 14 + n * 4) };
    return <Hop key={successorHopKey} from={n} {...successorHop} {...SAME_SCENE.successorHop} />;
  });
  const doubleHops = map(range(0, 5), (n) => {
    const doubleHopKey = `g${n}`;
    const forwardHop = { to: n + 2, p: grow(frame, 40 + n * 5, 50 + n * 5) };
    const backHop = { from: n + 2, to: n + 1, p: grow(frame, 46 + n * 5, 56 + n * 5) };
    return (
      <g key={doubleHopKey}>
        <Hop from={n} {...forwardHop} {...SAME_SCENE.forwardHop} />
        <Hop {...backHop} {...SAME_SCENE.backHop} />
      </g>
    );
  });
  const numberDots = map(range(0, 8), (n) => (
    <g key={n}>
      <circle cx={xOf(n)} {...SAME_SCENE.numberDot} />
      <text x={xOf(n)} {...SAME_SCENE.numberText}>
        {n}
      </text>
    </g>
  ));
  const legendLines = map(legend, ({ y, tone, p, text }) => (
    <text key={y} {...SAME_SCENE.legendText} y={y} fill={TONE_HEX[tone]} opacity={p}>
      {text}
    </text>
  ));
  const sameStampP = grow(frame, 92, 102);
  return (
    <svg viewBox={FNB_VIEW} style={FULL_SIZE}>
      <defs>{arrowHeads}</defs>
      <path {...SAME_SCENE.numberLine} />
      {successorHops}
      {doubleHops}
      {numberDots}
      <circle {...SAME_SCENE.zeroRing} opacity={zeroP} />
      <text {...SAME_SCENE.zeroText} opacity={zeroP}>
        {t.zeroNote}
      </text>
      {legendLines}
      <Stamp {...SAME_SCENE.sameStamp} text={t.sameStamp} p={sameStampP} />
    </svg>
  );
}
