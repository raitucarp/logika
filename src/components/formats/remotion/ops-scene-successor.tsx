"use client";

import React from "react";
import { match } from "ts-pattern";
import { includes, map, range } from "lodash-es";
import { ArrowheadMarker } from "./ArrowheadMarker";
import { TONE_HEX, grow, type SceneTone } from "./prop-scene-kit-parts";
import { OPS_VIEW } from "./ops-scene-unary";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const HOP_TONES: SceneTone[] = ["teal", "coral", "gold"];
const NUMBERS = range(0, 7);
const LINE_Y = 178;
const xOf = (n: number) => 150 + n * 108;

const HOP_HOP_LINE = { pathLength: 1, fill: "none", strokeDasharray: "1" } as const;

/** An arc above (or below) the number line from m to n, drawn up to progress p. */
function Hop({
  from,
  to,
  lift,
  tone,
  p,
  uid,
}: {
  readonly from: number;
  readonly to: number;
  readonly lift: number;
  readonly tone: SceneTone;
  readonly p: number;
  readonly uid: string;
}) {
  const x1 = xOf(from);
  const x2 = xOf(to);
  const y = lift > 0 ? LINE_Y - 16 : LINE_Y + 16;
  const hopPath = `M${x1} ${y} Q${(x1 + x2) / 2} ${y - lift} ${x2 + (x2 > x1 ? -6 : 6)} ${y}`;
  const hopWidth = tone === "gold" ? 4 : 3;
  const hopHead = p > 0.96 ? `url(#${uid}-${tone})` : undefined;
  const hopLineStrokeDashoffset = 1 - p;
  return (
    <path
      d={hopPath}
      {...HOP_HOP_LINE}
      stroke={TONE_HEX[tone]}
      strokeWidth={hopWidth}
      strokeDashoffset={hopLineStrokeDashoffset}
      markerEnd={hopHead}
    />
  );
}

const SUCCESSOR_SCENE = {
  successorHop: { lift: 44, tone: "teal" },
  predecessorHop: { lift: -44, tone: "coral" },
  doubleHop: { lift: 104, tone: "gold" },
  disc: { cy: LINE_Y, r: 22, fill: "#13202e", strokeWidth: "3" },
  ringCircle: { cy: LINE_Y, r: 30, fill: "none", stroke: TONE_HEX.gold, strokeWidth: "2.5", strokeDasharray: "5 4" },
  numberText: { y: LINE_Y + 7, textAnchor: "middle", fill: "#F6F0E4", fontSize: "20", fontWeight: "bold" },
  legendText: { x: 34, fontSize: "17", fontWeight: "bold" },
  numberLine: { d: `M${xOf(-0.8)} ${LINE_Y} H${xOf(6.8)}`, stroke: "rgba(246,240,228,0.5)", strokeWidth: "2" },
} as const;

/** Babak 2: the successor relation on the integers: S, its converse S⁻¹, S | S (two hops), and S[{1, 2, 3}]. */
export function SuccessorScene({ frame, t }: ActProps) {
  const uid = "ops-succ";
  const startSet = [1, 2, 3];
  const imageSet = [2, 3, 4];
  const startP = grow(frame, 78, 88);
  const imageP = grow(frame, 88, 98);
  const legend: { text?: string; tone: SceneTone; p: number; y: number }[] = [
    { text: t.succTitle, tone: "teal", p: grow(frame, 2, 12), y: 96 },
    { text: t.predTitle, tone: "coral", p: grow(frame, 24, 34), y: 262 },
    { text: t.twoStepTitle, tone: "gold", p: grow(frame, 46, 56), y: 48 },
    { text: t.succImage, tone: "base", p: imageP, y: 304 },
  ];
  const arrowHeads = map(HOP_TONES, (tone) => {
    const arrowheadId = `${uid}-${tone}`;
    return <ArrowheadMarker key={tone} id={arrowheadId} color={TONE_HEX[tone]} />;
  });
  const successorHops = map(range(0, 6), (n) => {
    const successorHopKey = `s${n}`;
    const successorHop = { to: n + 1, p: grow(frame, 4 + n * 3, 14 + n * 3) };
    return <Hop key={successorHopKey} uid={uid} from={n} {...successorHop} {...SUCCESSOR_SCENE.successorHop} />;
  });
  const predecessorHops = map(range(0, 6), (n) => {
    const predecessorHopKey = `p${n}`;
    const predecessorHop = { from: n + 1, p: grow(frame, 26 + n * 3, 36 + n * 3) };
    return <Hop key={predecessorHopKey} uid={uid} {...predecessorHop} to={n} {...SUCCESSOR_SCENE.predecessorHop} />;
  });
  const doubleHops = map(range(0, 5), (n) => {
    const doubleHopKey = `ss${n}`;
    const doubleHop = { to: n + 2, p: grow(frame, 48 + n * 4, 60 + n * 4) };
    return <Hop key={doubleHopKey} uid={uid} from={n} {...doubleHop} {...SUCCESSOR_SCENE.doubleHop} />;
  });
  const numberDots = map(NUMBERS, (n) => {
    const ring = match(n)
      .when(
        (id) => includes(imageSet, id),
        () => imageP,
      )
      .when(
        (id) => includes(startSet, id),
        () => startP * (1 - imageP),
      )
      .otherwise(() => 0);
    const dotStroke = includes(imageSet, n) && imageP > 0.5 ? TONE_HEX.gold : TONE_HEX.teal;
    return (
      <g key={n}>
        <circle cx={xOf(n)} {...SUCCESSOR_SCENE.disc} stroke={dotStroke} />
        <circle cx={xOf(n)} {...SUCCESSOR_SCENE.ringCircle} opacity={ring} />
        <text x={xOf(n)} {...SUCCESSOR_SCENE.numberText}>
          {n}
        </text>
      </g>
    );
  });
  const legendLines = map(legend, ({ y, tone, p, text }) => (
    <text key={y} {...SUCCESSOR_SCENE.legendText} y={y} fill={TONE_HEX[tone]} opacity={p}>
      {text}
    </text>
  ));
  return (
    <svg viewBox={OPS_VIEW} style={FULL_SIZE}>
      <defs>{arrowHeads}</defs>
      <path {...SUCCESSOR_SCENE.numberLine} />
      {successorHops}
      {predecessorHops}
      {doubleHops}
      {numberDots}
      {legendLines}
    </svg>
  );
}
