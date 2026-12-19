"use client";

import React from "react";
import { interpolate } from "remotion";
import { map, range, replace, round } from "lodash-es";
import { match } from "ts-pattern";
import { CLAMP, grow } from "./prop-scene-kit-parts";
import { HUE, PTL_VIEW } from "./ptl-scene-kit-parts";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const LEFT = 80;
const RIGHT = 800;
const SPAN = 4;
const TOP_Y = 110;
const LOW_Y = 230;

/** Screen x of a real number on the strip [-SPAN, SPAN] (clamped to the ends). */
const px = (v: number) => round(LEFT + ((Math.max(-SPAN, Math.min(SPAN, v)) + SPAN) / (2 * SPAN)) * (RIGHT - LEFT), 2);

/** A number with two decimals and an Indonesian comma. */
const fmt = (v: number) => replace(String(round(v, 2)), ".", ",");

/** Where x is at this frame: sliding in from the right, resting on 0, then sliding out to the left. */
const xAt = (frame: number) =>
  match(frame)
    .when(
      (f) => f < 44,
      (f) => interpolate(f, [6, 44], [3, 0.2], CLAMP),
    )
    .when(
      (f) => f < 64,
      () => 0,
    )
    .otherwise((f) => interpolate(f, [64, 100], [-0.2, -3], CLAMP));

const RECIPROCAL_SCENE = {
  tick: { stroke: HUE.ink, strokeWidth: "1.5" },
  tickText: { textAnchor: "middle", fill: HUE.muted, fontSize: "14" },
  axis: { x1: LEFT - 14, x2: RIGHT + 14, stroke: HUE.ink, strokeWidth: "2" },
  thread: { y1: TOP_Y, y2: LOW_Y, stroke: HUE.gold, strokeWidth: "2.5" },
  argumentDot: { cy: TOP_Y, r: 9, fill: HUE.gold },
  valueDot: { cy: LOW_Y, r: 9, fill: HUE.teal },
  offscreenText: { y: LOW_Y + 6, textAnchor: "middle", fill: HUE.teal, fontSize: "22", fontWeight: "bold" },
  missingCircle: { cx: px(0), cy: TOP_Y, r: 9, fill: "none", stroke: HUE.warn, strokeWidth: "3", strokeDasharray: "3 3" },
  argumentText: { x: LEFT, y: TOP_Y - 34, fill: HUE.muted, fontSize: "15" },
  resultText: { x: LEFT, y: LOW_Y + 50, fill: HUE.muted, fontSize: "15" },
  formulaText: { x: 440, y: 44, textAnchor: "middle", fontSize: "22", fontWeight: "bold" },
  domText: { x: 440, y: 320, textAnchor: "middle", fill: HUE.gold, fontSize: "19", fontWeight: "bold" },
} as const;

/** The strip of x above and the strip of 1/x below. */
function NumberLines() {
  const numberLines = map([TOP_Y, LOW_Y], (ly) => {
    const ticks = map(range(-SPAN, SPAN + 1), (k) => {
      const tick = { x1: px(k), y1: ly - 6, x2: px(k), y2: ly + 6 };
      const tickTextY = ly + 24;
      return (
        <g key={k}>
          <line {...tick} {...RECIPROCAL_SCENE.tick} />
          <text x={px(k)} y={tickTextY} {...RECIPROCAL_SCENE.tickText}>
            {k}
          </text>
        </g>
      );
    });
    return (
      <g key={ly}>
        <line {...RECIPROCAL_SCENE.axis} y1={ly} y2={ly} />
        {ticks}
      </g>
    );
  });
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
  const reciprocalThread = isDefined ? <line x1={px(x)} {...RECIPROCAL_SCENE.thread} x2={px(y)} /> : null;
  const inputDot = isDefined ? <circle cx={px(x)} {...RECIPROCAL_SCENE.argumentDot} /> : null;
  const outputDot = isDefined && !isOffscreen ? <circle cx={px(y)} {...RECIPROCAL_SCENE.valueDot} /> : null;
  const offscreenSign = y > 0 ? "»" : "«";
  const offscreenMark = isOffscreen ? (
    <text x={px(y)} {...RECIPROCAL_SCENE.offscreenText}>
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
export function ReciprocalScene({ frame, t }: ActProps) {
  const x = xAt(frame);
  const isDefined = x !== 0;
  const y = isDefined ? 1 / x : 0;

  const valueText = isDefined ? `${t.argPrefix ?? "x ="} ${fmt(x)} · ${t.valuePrefix ?? "1/x ="} ${fmt(y)}` : t.zeroTag;

  const formulaFill = isDefined ? HUE.ink : HUE.warn;
  const domTextOpacity = grow(frame, 88, 100);
  return (
    <svg viewBox={PTL_VIEW} style={FULL_SIZE}>
      <text {...RECIPROCAL_SCENE.argumentText}>{t.argLine}</text>
      <text {...RECIPROCAL_SCENE.resultText}>{t.valueLine}</text>
      <NumberLines />
      <ReciprocalMarks isDefined={isDefined} x={x} y={y} />

      <text {...RECIPROCAL_SCENE.formulaText} fill={formulaFill}>
        {valueText}
      </text>
      <text {...RECIPROCAL_SCENE.domText} opacity={domTextOpacity}>
        {t.domTag}
      </text>
    </svg>
  );
}
