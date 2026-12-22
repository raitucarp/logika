"use client";

import React from "react";
import { interpolate } from "remotion";
import { constant, map, range, replace, round } from "lodash-es";
import { match } from "ts-pattern";
import { CLAMP, grow } from "./prop-scene-kit-parts";
import { HUE, PARTIAL_FUNCTION_VIEW } from "./partial-function-scene-kit-parts";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

const LEFT = 80;
const RIGHT = 800;
const SPAN = 4;
const TOP_Y = 110;
const LOW_Y = 230;

/** Screen x of a real number on the strip [-SPAN, SPAN] (clamped to the ends). */
const pixels = (number: number) =>
  round(LEFT + ((Math.max(-SPAN, Math.min(SPAN, number)) + SPAN) / (2 * SPAN)) * (RIGHT - LEFT), 2);

/** A number with two decimals and an Indonesian comma. */
const format = (number: number) => replace(String(round(number, 2)), ".", ",");

const isSlidingIn = (currentFrame: number) => currentFrame < 44;
const slideInFromRight = (currentFrame: number) => interpolate(currentFrame, [6, 44], [3, 0.2], CLAMP);
const isRestingAtZero = (currentFrame: number) => currentFrame < 64;
const slideOutToLeft = (currentFrame: number) => interpolate(currentFrame, [64, 100], [-0.2, -3], CLAMP);

/** Where x is at this frame: sliding in from the right, resting on 0, then sliding out to the left. */
const xAt = (frame: number) =>
  match(frame).when(isSlidingIn, slideInFromRight).when(isRestingAtZero, constant(0)).otherwise(slideOutToLeft);

const RECIPROCAL_SCENE = {
  tick: { stroke: HUE.ink, strokeWidth: "1.5" },
  tickText: { textAnchor: "middle", fill: HUE.muted, fontSize: "14" },
  axis: { x1: LEFT - 14, x2: RIGHT + 14, stroke: HUE.ink, strokeWidth: "2" },
  thread: { y1: TOP_Y, y2: LOW_Y, stroke: HUE.gold, strokeWidth: "2.5" },
  argumentDot: { cy: TOP_Y, r: 9, fill: HUE.gold },
  valueDot: { cy: LOW_Y, r: 9, fill: HUE.teal },
  offscreenText: { y: LOW_Y + 6, textAnchor: "middle", fill: HUE.teal, fontSize: "22", fontWeight: "bold" },
  missingCircle: {
    cx: pixels(0),
    cy: TOP_Y,
    r: 9,
    fill: "none",
    stroke: HUE.warn,
    strokeWidth: "3",
    strokeDasharray: "3 3",
  },
  argumentText: { x: LEFT, y: TOP_Y - 34, fill: HUE.muted, fontSize: "15" },
  resultText: { x: LEFT, y: LOW_Y + 50, fill: HUE.muted, fontSize: "15" },
  formulaText: { x: 440, y: 44, textAnchor: "middle", fontSize: "22", fontWeight: "bold" },
  domainText: { x: 440, y: 320, textAnchor: "middle", fill: HUE.gold, fontSize: "19", fontWeight: "bold" },
} as const;

const renderNumberLine = (lineY: number) => {
  const renderIndex = (index: number) => {
    const tick = { x1: pixels(index), y1: lineY - 6, x2: pixels(index), y2: lineY + 6 };
    const tickTextY = lineY + 24;
    return (
      <g key={index}>
        <line {...tick} {...RECIPROCAL_SCENE.tick} />
        <text x={pixels(index)} y={tickTextY} {...RECIPROCAL_SCENE.tickText}>
          {index}
        </text>
      </g>
    );
  };
  const ticks = map(range(-SPAN, SPAN + 1), renderIndex);
  return (
    <g key={lineY}>
      <line {...RECIPROCAL_SCENE.axis} y1={lineY} y2={lineY} />
      {ticks}
    </g>
  );
};

/** The strip of x above and the strip of 1/x below. */
function NumberLines() {
  const numberLines = map([TOP_Y, LOW_Y], renderNumberLine);
  return <>{numberLines}</>;
}

interface ReciprocalMarksProps {
  readonly isDefined: boolean;
  readonly x: number;
  readonly y: number;
}

/** x, its value and the thread between them; at 0 only an empty ring. */
function ReciprocalMarks({ isDefined, x, y }: ReciprocalMarksProps) {
  const isOffscreen = isDefined && Math.abs(y) > SPAN;
  const reciprocalThread = isDefined ? <line x1={pixels(x)} {...RECIPROCAL_SCENE.thread} x2={pixels(y)} /> : null;
  const inputDot = isDefined ? <circle cx={pixels(x)} {...RECIPROCAL_SCENE.argumentDot} /> : null;
  const outputDot = isDefined && !isOffscreen ? <circle cx={pixels(y)} {...RECIPROCAL_SCENE.valueDot} /> : null;
  const offscreenSign = y > 0 ? "»" : "«";
  const offscreenMark = isOffscreen ? (
    <text x={pixels(y)} {...RECIPROCAL_SCENE.offscreenText}>
      {offscreenSign}
    </text>
  ) : null;
  const missingRing = !isDefined ? <circle {...RECIPROCAL_SCENE.missingCircle} /> : null;
  return (
    <>
      {reciprocalThread}
      {inputDot}
      {outputDot}
      {offscreenMark}
      {missingRing}
    </>
  );
}

/** Babak 2: f(x) = 1/x on the real line; as x nears 0 the value runs off the strip, and at 0 there is nothing: f(0)↑. */
export function ReciprocalScene({ frame, labels }: ActionProps) {
  const x = xAt(frame);
  const isDefined = x !== 0;
  const y = isDefined ? 1 / x : 0;

  const valueText = isDefined
    ? `${labels.argPrefix ?? "x ="} ${format(x)} · ${labels.valuePrefix ?? "1/x ="} ${format(y)}`
    : labels.zeroTag;

  const formulaFill = isDefined ? HUE.ink : HUE.warn;
  const domainTextOpacity = grow(frame, 88, 100);
  return (
    <Drawing.Canvas viewBox={PARTIAL_FUNCTION_VIEW} style={FULL_SIZE}>
      <Drawing.Text {...RECIPROCAL_SCENE.argumentText}>{labels.argLine}</Drawing.Text>
      <Drawing.Text {...RECIPROCAL_SCENE.resultText}>{labels.valueLine}</Drawing.Text>
      <NumberLines />
      <ReciprocalMarks isDefined={isDefined} x={x} y={y} />

      <Drawing.Text {...RECIPROCAL_SCENE.formulaText} fill={formulaFill}>
        {valueText}
      </Drawing.Text>
      <Drawing.Text {...RECIPROCAL_SCENE.domainText} opacity={domainTextOpacity}>
        {labels.domTag}
      </Drawing.Text>
    </Drawing.Canvas>
  );
}
