"use client";

import React from "react";
import { map, range, round } from "lodash-es";
import { interpolate } from "remotion";
import { CLAMP, grow } from "./prop-scene-kit";
import { HUE, RLN_VIEW, Tag, type RlnSceneProps } from "./rln-scene-kit";

const LINE_Y = 168;
const X0 = 50;
const X1 = 830;
/** The ruler first shows [0, 3], then zooms to [1.395, 1.425] round the gap. */
const ZOOM = { from: 56, to: 74 };
/** Fractions shown in turn: members (p² < 2) below the line in teal, upper bounds (p² > 2) above it in gold, in two rows. */
const MARKS = [
  { p: 3, q: 1, at: 18, bound: true, row: 0 },
  { p: 1, q: 1, at: 22, bound: false, row: 0 },
  { p: 2, q: 1, at: 28, bound: true, row: 0 },
  { p: 3, q: 2, at: 34, bound: true, row: 1 },
  { p: 7, q: 5, at: 40, bound: false, row: 0 },
  { p: 17, q: 12, at: 78, bound: true, row: 0 },
  { p: 41, q: 29, at: 84, bound: false, row: 0 },
  { p: 577, q: 408, at: 90, bound: true, row: 1 },
];

/**
 * Babak 3: the rationals on the ruler. The set {p ∈ ℚ : p² < 2 or p < 0} runs in teal up to a gap, its upper
 * bounds in gold beyond it; 3, then Ne' Lai's shaves 2, 3/2, 17/12, 577/408 come ever closer to the gap as the ruler zooms in, yet
 * no fraction sits in the gap, so no bound is the least.
 */
export function GapScene({ frame, t }: RlnSceneProps) {
  const lo = interpolate(frame, [ZOOM.from, ZOOM.to], [0, 1.395], CLAMP);
  const hi = interpolate(frame, [ZOOM.from, ZOOM.to], [3, 1.425], CLAMP);
  const xOf = (v: number) => X0 + ((v - lo) / (hi - lo)) * (X1 - X0);
  const gapX = round(xOf(Math.SQRT2), 2);
  const band = grow(frame, 4, 16);
  /** About 10 to 100 ticks at any zoom; whole numbers are labelled only on the wide ruler. */
  const step = 10 ** Math.floor(Math.log10((hi - lo) / 10));
  const ticks = range(Math.ceil(lo / step - 1e-9), Math.floor(hi / step + 1e-9) + 1);

  return (
    <svg viewBox={RLN_VIEW} style={{ width: "100%", height: "100%" }}>
      <Tag x={440} y={30} text={t.setLine ?? ""} size={19} color={HUE.ink} />
      <line x1={X0} y1={LINE_Y} x2={X1} y2={LINE_Y} stroke={HUE.muted} strokeWidth={2} />
      <line x1={X0} y1={LINE_Y} x2={round(X0 + (gapX - 6 - X0) * band, 2)} y2={LINE_Y} stroke={HUE.teal} strokeWidth={7} strokeLinecap="round" />
      <line x1={X1} y1={LINE_Y} x2={round(X1 - (X1 - gapX - 6) * band, 2)} y2={LINE_Y} stroke={HUE.gold} strokeWidth={7} strokeLinecap="round" />
      {map(ticks, (k) => {
        const x = round(xOf(k * step), 2);
        const whole = hi - lo > 1 && Math.abs(k * step - Math.round(k * step)) < 1e-9;
        return (
          <g key={`${step}-${k}`}>
            <line x1={x} y1={LINE_Y + 6} x2={x} y2={LINE_Y + (whole ? 18 : 11)} stroke={HUE.ink} strokeWidth={whole ? 2 : 1} strokeOpacity={0.7} />
            {whole && <Tag x={x} y={LINE_Y + 34} text={String(Math.round(k * step))} size={15} color={HUE.muted} />}
          </g>
        );
      })}
      <circle cx={gapX} cy={LINE_Y} r={7} fill={HUE.night} stroke={HUE.ink} strokeWidth={2} strokeDasharray="3 2" />
      <Tag x={gapX} y={LINE_Y + 92} text={t.gapTag ?? ""} size={16} />
      {frame < ZOOM.from && <Tag x={X0} y={LINE_Y - 22} text={t.negativeTag ?? ""} color={HUE.teal} size={15} anchor="start" />}
      {map(MARKS, (m) => {
        const v = m.p / m.q;
        const on = grow(frame, m.at, m.at + 6);
        if (on <= 0 || v < lo || v > hi) return null;
        const x = round(xOf(v), 2);
        const y = m.bound ? LINE_Y - 34 - m.row * 26 : LINE_Y + 62;
        const tone = m.bound ? HUE.gold : HUE.teal;
        return (
          <g key={`${m.p}/${m.q}`} opacity={round(on, 2)}>
            <line x1={x} y1={LINE_Y} x2={x} y2={m.bound ? y + 10 : y - 10} stroke={tone} strokeWidth={2} />
            <circle cx={x} cy={LINE_Y} r={5} fill={tone} />
            <Tag x={x} y={y} text={m.q === 1 ? String(m.p) : `${m.p}/${m.q}`} color={tone} size={17} />
          </g>
        );
      })}
      <g opacity={round(grow(frame, 94, 100), 2)}><Tag x={440} y={300} text={t.noLubLine ?? ""} color={HUE.gold} size={18} /></g>
    </svg>
  );
}
