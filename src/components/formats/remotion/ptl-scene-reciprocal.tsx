"use client";

import React from "react";
import { interpolate } from "remotion";
import { map, range, replace, round } from "lodash-es";
import { match } from "ts-pattern";
import { CLAMP, grow } from "./prop-scene-kit";
import { HUE, PTL_VIEW } from "./ptl-scene-kit";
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
    .when((f) => f < 44, (f) => interpolate(f, [6, 44], [3, 0.2], CLAMP))
    .when((f) => f < 64, () => 0)
    .otherwise((f) => interpolate(f, [64, 100], [-0.2, -3], CLAMP));

/** Babak 2: f(x) = 1/x on the real line; as x nears 0 the value runs off the strip, and at 0 there is nothing: f(0)↑. */
export function ReciprocalScene({ frame, t }: ActProps) {
  const x = xAt(frame);
  const isDefined = x !== 0;
  const y = isDefined ? 1 / x : 0;
  const isOffscreen = isDefined && Math.abs(y) > SPAN;
  const valueText = isDefined ? `${t.argPrefix ?? "x ="} ${fmt(x)} · ${t.valuePrefix ?? "1/x ="} ${fmt(y)}` : t.zeroTag;

  const numberLines = map([TOP_Y, LOW_Y], (ly) => {
    const ticks = map(range(-SPAN, SPAN + 1), (k) => (
      <g key={k}>
        <line x1={px(k)} y1={ly - 6} x2={px(k)} y2={ly + 6} stroke={HUE.ink} strokeWidth="1.5" />
        <text x={px(k)} y={ly + 24} textAnchor="middle" fill={HUE.muted} fontSize="14">{k}</text>
      </g>
    ));
    return (
      <g key={ly}>
        <line x1={LEFT - 14} y1={ly} x2={RIGHT + 14} y2={ly} stroke={HUE.ink} strokeWidth="2" />
        {ticks}
      </g>
    );
  });
  const reciprocalThread = isDefined ? <line x1={px(x)} y1={TOP_Y} x2={px(y)} y2={LOW_Y} stroke={HUE.gold} strokeWidth="2.5" /> : null;
  const inputDot = isDefined ? <circle cx={px(x)} cy={TOP_Y} r={9} fill={HUE.gold} /> : null;
  const outputDot = isDefined && !isOffscreen ? <circle cx={px(y)} cy={LOW_Y} r={9} fill={HUE.teal} /> : null;
  const offscreenSign = y > 0 ? "»" : "«";
  const offscreenMark = isOffscreen ? <text x={px(y)} y={LOW_Y + 6} textAnchor="middle" fill={HUE.teal} fontSize="22" fontWeight="bold">{offscreenSign}</text> : null;
  const missingRing = !isDefined ? <circle cx={px(0)} cy={TOP_Y} r={9} fill="none" stroke={HUE.warn} strokeWidth="3" strokeDasharray="3 3" /> : null;
  const formulaFill = isDefined ? HUE.ink : HUE.warn;
  return (
    <svg viewBox={PTL_VIEW} style={FULL_SIZE}>
      <text x={LEFT} y={TOP_Y - 34} fill={HUE.muted} fontSize="15">{t.argLine}</text>
      <text x={LEFT} y={LOW_Y + 50} fill={HUE.muted} fontSize="15">{t.valueLine}</text>
      {numberLines}
      {reciprocalThread}
      {inputDot}
      {outputDot}
      {offscreenMark}
      {missingRing}
      <text x={440} y={44} textAnchor="middle" fill={formulaFill} fontSize="22" fontWeight="bold">
        {valueText}
      </text>
      <text x={440} y={320} textAnchor="middle" fill={HUE.gold} fontSize="19" fontWeight="bold" opacity={grow(frame, 88, 100)}>{t.domTag}</text>
    </svg>
  );
}
