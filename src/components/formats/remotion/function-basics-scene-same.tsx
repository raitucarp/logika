"use client";

import React from "react";
import { map, range } from "lodash-es";
import { ArrowheadMarker } from "./ArrowheadMarker";
import { TONE_HEX, grow, type SceneTone } from "./prop-scene-kit-parts";
import { Stamp } from "./tree-scene-kit";
import { FUNCTION_BASICS_VIEW } from "./function-basics-scene-kit-parts";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

interface RenderLegendLineInput {
  y: number;
  tone: SceneTone;
  progress: number;
  text?: string;
}

const HOP_TONES: SceneTone[] = ["teal", "coral", "gold"];
const LINE_Y = 190;
const xOf = (number: number) => 120 + number * 92;

const HOP_HOP_LINE = { pathLength: 1, fill: "none", strokeWidth: 3 } as const;

interface HopProps {
  readonly from: number;
  readonly to: number;
  readonly lift: number;
  readonly tone: SceneTone;
  readonly progress: number;
  readonly isDashed?: boolean;
}

/** An arc above (lift > 0) or below the number line from m to n, drawn up to progress p. */
function Hop({ from, to, lift, tone, progress, isDashed = false }: HopProps) {
  const [x1, x2] = [xOf(from), xOf(to)];
  const y = lift > 0 ? LINE_Y - 20 : LINE_Y + 20;
  const hopPath = `M${x1} ${y} Q${(x1 + x2) / 2} ${y - lift} ${x2 + (x2 > x1 ? -6 : 6)} ${y}`;
  const hopDash = isDashed ? "0.03 0.02" : "1";
  const hopDashOffset = isDashed ? 0 : 1 - progress;
  const hopOpacity = isDashed ? progress : 1;
  const hopHead = progress > 0.96 ? `url(#fnb-same-${tone})` : undefined;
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
  zeroRing: {
    cx: xOf(0),
    cy: LINE_Y,
    r: 29,
    fill: "none",
    stroke: TONE_HEX.gold,
    strokeWidth: "2.5",
    strokeDasharray: "5 4",
  },
  zeroText: { x: xOf(0), y: LINE_Y + 62, textAnchor: "middle", fill: TONE_HEX.gold, fontSize: "15" },
  sameStamp: { x: 610, y: 300, width: 200, tone: "teal" },
} as const;

const renderNumberDot = (index: number) => (
  <g key={index}>
    <circle cx={xOf(index)} {...SAME_SCENE.numberDot} />
    <text x={xOf(index)} {...SAME_SCENE.numberText}>
      {index}
    </text>
  </g>
);

/** Babak 3: f(x) = x + 1 hops one step; g(x) = x + 2 − 1 hops two and back one. Same landing everywhere, so f = g; 0 is never reached. */
export function SameScene({ frame, labels }: ActionProps) {
  const zeroProgress = grow(frame, 80, 90);
  const legend: { text?: string; tone: SceneTone; progress: number; y: number }[] = [
    { text: labels.fTitle, tone: "teal", progress: grow(frame, 2, 10), y: 40 },
    { text: labels.gTitle, tone: "gold", progress: grow(frame, 38, 46), y: 68 },
  ];
  const renderArrowHead = (tone: SceneTone) => {
    const arrowheadId = `fnb-same-${tone}`;
    return <ArrowheadMarker key={tone} id={arrowheadId} color={TONE_HEX[tone]} />;
  };
  const arrowHeads = map(HOP_TONES, renderArrowHead);
  const renderSuccessorHop = (index: number) => {
    const successorHopKey = `f${index}`;
    const successorHop = { to: index + 1, progress: grow(frame, 4 + index * 4, 14 + index * 4) };
    return <Hop key={successorHopKey} from={index} {...successorHop} {...SAME_SCENE.successorHop} />;
  };
  const successorHops = map(range(0, 7), renderSuccessorHop);
  const renderDoubleHop = (index: number) => {
    const doubleHopKey = `g${index}`;
    const forwardHop = { to: index + 2, progress: grow(frame, 40 + index * 5, 50 + index * 5) };
    const backHop = { from: index + 2, to: index + 1, progress: grow(frame, 46 + index * 5, 56 + index * 5) };
    return (
      <Drawing.Group key={doubleHopKey}>
        <Hop from={index} {...forwardHop} {...SAME_SCENE.forwardHop} />
        <Hop {...backHop} {...SAME_SCENE.backHop} />
      </Drawing.Group>
    );
  };
  const doubleHops = map(range(0, 5), renderDoubleHop);
  const numberDots = map(range(0, 8), renderNumberDot);
  const renderLegendLine = ({ y, tone, progress, text }: RenderLegendLineInput) => (
    <Drawing.Text key={y} {...SAME_SCENE.legendText} y={y} fill={TONE_HEX[tone]} opacity={progress}>
      {text}
    </Drawing.Text>
  );
  const legendLines = map(legend, renderLegendLine);
  const sameStampProgress = grow(frame, 92, 102);
  return (
    <Drawing.Canvas viewBox={FUNCTION_BASICS_VIEW} style={FULL_SIZE}>
      <Drawing.Definitions>{arrowHeads}</Drawing.Definitions>
      <Drawing.Path {...SAME_SCENE.numberLine} />
      {successorHops}
      {doubleHops}
      {numberDots}
      <Drawing.Circle {...SAME_SCENE.zeroRing} opacity={zeroProgress} />
      <Drawing.Text {...SAME_SCENE.zeroText} opacity={zeroProgress}>
        {labels.zeroNote}
      </Drawing.Text>
      {legendLines}
      <Stamp {...SAME_SCENE.sameStamp} text={labels.sameStamp} progress={sameStampProgress} />
    </Drawing.Canvas>
  );
}
