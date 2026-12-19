"use client";

import React from "react";
import { map, range, round } from "lodash-es";
import { grow } from "./prop-scene-kit";
import { ARF_VIEW, HUE, Line } from "./arf-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

/** ½_ℝ ∋ ⅓ ∋ ⟨1_ℤ, 3_ℤ⟩ ∋ {1_ℤ} ∋ 1_ℤ ∋ ⟨1, 0⟩ ∋ {1} ∋ 1: seven braces, then a natural number (stage label `coreNat`). */
const DEPTH = 7;
const CX = 175;
const CY = 172;
const TONES = [HUE.gold, HUE.in, HUE.teal, HUE.out];

/** When layer k opens (0 is the real ½_ℝ itself). */
const openAt = (k: number) => 4 + k * 10;

/**
 * Babak 1: the real ½_ℝ is opened like a parcel wrapped in seven boxes, one brace each, down to a natural number;
 * each layer's line is written beside it. Then a stamp: nobody reasons through these layers; once built, they
 * are forgotten.
 */
export function LayersScene({ frame, t }: ActProps) {
  const stamp = grow(frame, 88, 98);
  const nestedLayers = map(range(DEPTH), (k) => {
    const p = grow(frame, openAt(k), openAt(k) + 8);
    const w = 310 - k * 40;
    const h = 280 - k * 36;
    const layerDash = k % 2 ? "8 5" : undefined;
    return (
      <rect key={k} x={CX - w / 2} y={CY - h / 2} width={w} height={h} rx={14 - k} fill="none"
        stroke={TONES[k % TONES.length]} strokeWidth="3" opacity={round(p, 2)} strokeDasharray={layerDash} />
    );
  });
  const layerLines = map(range(DEPTH + 1), (k) => {
    const lineSize = k === 0 ? 17 : 16;
    const lineColor = k === DEPTH ? HUE.gold : TONES[k % TONES.length];
    return (
      <Line key={k} x={370} y={34 + k * 31} anchor="start" text={t[`layer${k + 1}`] ?? ""} size={lineSize}
        color={lineColor} opacity={grow(frame, openAt(k), openAt(k) + 6)} />
    );
  });
  return (
    <svg viewBox={ARF_VIEW} style={FULL_SIZE}>
      {nestedLayers}
      <g opacity={round(grow(frame, openAt(DEPTH), openAt(DEPTH) + 8), 2)}>
        <circle cx={CX} cy={CY} r={20} fill={HUE.gold} />
        <text x={CX} y={CY + 7} textAnchor="middle" fontSize="20" fontWeight="bold" fill={HUE.night}>{t.coreNat ?? ""}</text>
      </g>
      {layerLines}
      <Line x={CX} y={322} text={t.depthCount ?? ""} size={16} color={HUE.muted} opacity={grow(frame, 80, 88)} />
      <g opacity={round(stamp, 2)} transform={`rotate(-6 ${CX} ${CY})`}>
        <rect x={CX - 120} y={CY - 26} width={240} height={52} rx={8} fill="rgba(26,23,18,0.82)" stroke={HUE.out} strokeWidth="3" />
        <text x={CX} y={CY + 7} textAnchor="middle" fontSize="19" fontWeight="bold" fill={HUE.out}>{t.forgetStamp ?? ""}</text>
      </g>
    </svg>
  );
}
