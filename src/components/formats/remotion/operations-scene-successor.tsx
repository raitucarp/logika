"use client";

import { match } from "ts-pattern";
import { constant, includes, map, range } from "lodash-es";
import { ArrowheadMarker } from "./ArrowheadMarker";
import { TONE_HEX, grow, type SceneTone } from "./prop-scene-kit-parts";
import { OPERATIONS_VIEW } from "./operations-scene-unary";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import { Hop, LINE_Y, xOf } from "./operations-scene-successor-parts";
import * as Drawing from "@/components/ui/Drawing";

interface RenderLegendLineInput {
  y: number;
  tone: SceneTone;
  progress: number;
  text?: string;
}

const HOP_TONES: SceneTone[] = ["teal", "coral", "gold"];
const NUMBERS = range(0, 7);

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
export function SuccessorScene({ frame, labels }: ActionProps) {
  const uniqueIdentifier = "ops-succ";
  const startSet = [1, 2, 3];
  const imageSet = [2, 3, 4];
  const startProgress = grow(frame, 78, 88);
  const imageProgress = grow(frame, 88, 98);
  const legend: { text?: string; tone: SceneTone; progress: number; y: number }[] = [
    { text: labels.succTitle, tone: "teal", progress: grow(frame, 2, 12), y: 96 },
    { text: labels.predTitle, tone: "coral", progress: grow(frame, 24, 34), y: 262 },
    { text: labels.twoStepTitle, tone: "gold", progress: grow(frame, 46, 56), y: 48 },
    { text: labels.succImage, tone: "base", progress: imageProgress, y: 304 },
  ];
  const renderArrowHead = (tone: SceneTone) => {
    const arrowheadId = `${uniqueIdentifier}-${tone}`;
    return <ArrowheadMarker key={tone} id={arrowheadId} color={TONE_HEX[tone]} />;
  };
  const arrowHeads = map(HOP_TONES, renderArrowHead);
  const renderSuccessorHop = (index: number) => {
    const successorHopKey = `s${index}`;
    const successorHop = { to: index + 1, progress: grow(frame, 4 + index * 3, 14 + index * 3) };
    return (
      <Hop
        key={successorHopKey}
        uniqueIdentifier={uniqueIdentifier}
        from={index}
        {...successorHop}
        {...SUCCESSOR_SCENE.successorHop}
      />
    );
  };
  const successorHops = map(range(0, 6), renderSuccessorHop);
  const renderPredecessorHop = (index: number) => {
    const predecessorHopKey = `p${index}`;
    const predecessorHop = { from: index + 1, progress: grow(frame, 26 + index * 3, 36 + index * 3) };
    return (
      <Hop
        key={predecessorHopKey}
        uniqueIdentifier={uniqueIdentifier}
        {...predecessorHop}
        to={index}
        {...SUCCESSOR_SCENE.predecessorHop}
      />
    );
  };
  const predecessorHops = map(range(0, 6), renderPredecessorHop);
  const renderDoubleHop = (index: number) => {
    const doubleHopKey = `ss${index}`;
    const doubleHop = { to: index + 2, progress: grow(frame, 48 + index * 4, 60 + index * 4) };
    return (
      <Hop
        key={doubleHopKey}
        uniqueIdentifier={uniqueIdentifier}
        from={index}
        {...doubleHop}
        {...SUCCESSOR_SCENE.doubleHop}
      />
    );
  };
  const doubleHops = map(range(0, 5), renderDoubleHop);
  const renderNumberDot = (number: number) => {
    const isInImageSet = (id: number) => includes(imageSet, id);
    const isInStartSet = (id: number) => includes(startSet, id);
    const ring = match(number)
      .when(isInImageSet, constant(imageProgress))
      .when(isInStartSet, constant(startProgress * (1 - imageProgress)))
      .otherwise(constant(0));
    const dotStroke = includes(imageSet, number) && imageProgress > 0.5 ? TONE_HEX.gold : TONE_HEX.teal;
    return (
      <Drawing.Group key={number}>
        <Drawing.Circle cx={xOf(number)} {...SUCCESSOR_SCENE.disc} stroke={dotStroke} />
        <Drawing.Circle cx={xOf(number)} {...SUCCESSOR_SCENE.ringCircle} opacity={ring} />
        <Drawing.Text x={xOf(number)} {...SUCCESSOR_SCENE.numberText}>
          {number}
        </Drawing.Text>
      </Drawing.Group>
    );
  };
  const numberDots = map(NUMBERS, renderNumberDot);
  const renderLegendLine = ({ y, tone, progress, text }: RenderLegendLineInput) => (
    <Drawing.Text key={y} {...SUCCESSOR_SCENE.legendText} y={y} fill={TONE_HEX[tone]} opacity={progress}>
      {text}
    </Drawing.Text>
  );
  const legendLines = map(legend, renderLegendLine);
  return (
    <Drawing.Canvas viewBox={OPERATIONS_VIEW} style={FULL_SIZE}>
      <Drawing.Definitions>{arrowHeads}</Drawing.Definitions>
      <Drawing.Path {...SUCCESSOR_SCENE.numberLine} />
      {successorHops}
      {predecessorHops}
      {doubleHops}
      {numberDots}
      {legendLines}
    </Drawing.Canvas>
  );
}
