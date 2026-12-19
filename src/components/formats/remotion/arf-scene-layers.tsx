"use client";

import React from "react";
import { map, range, round } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { Line } from "./arf-scene-kit";
import { ARF_VIEW, HUE } from "./arf-scene-kit-parts";
import { FULL_SIZE, type ActProps } from "./stage-kit";

/** ½_ℝ ∋ ⅓ ∋ ⟨1_ℤ, 3_ℤ⟩ ∋ {1_ℤ} ∋ 1_ℤ ∋ ⟨1, 0⟩ ∋ {1} ∋ 1: seven braces, then a natural number (stage label `coreNat`). */
const DEPTH = 7;
const CX = 175;
const CY = 172;
const TONES = [HUE.gold, HUE.in, HUE.teal, HUE.out];

/** When layer k opens (0 is the real ½_ℝ itself). */
const openAt = (k: number) => 4 + k * 10;

const LAYERS_SCENE = {
  layerBox: { fill: "none", strokeWidth: "3" },
  layerText: { x: 370, anchor: "start" },
  coreDot: { cx: CX, cy: CY, r: 20, fill: HUE.gold },
  coreText: { x: CX, y: CY + 7, textAnchor: "middle", fontSize: "20", fontWeight: "bold", fill: HUE.night },
  depthText: { x: CX, y: 322, size: 16, color: HUE.muted },
  stampGroup: { transform: `rotate(-6 ${CX} ${CY})` },
  stampPlate: { x: CX - 120, y: CY - 26, width: 240, height: 52, rx: 8, fill: "rgba(26,23,18,0.82)", stroke: HUE.out, strokeWidth: "3" },
  stampText: { x: CX, y: CY + 7, textAnchor: "middle", fontSize: "19", fontWeight: "bold", fill: HUE.out },
} as const;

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
    const layerBox = { x: CX - w / 2, y: CY - h / 2, width: w, height: h, rx: 14 - k, opacity: round(p, 2) };
    return <rect key={k} {...layerBox} {...LAYERS_SCENE.layerBox} stroke={TONES[k % TONES.length]} strokeDasharray={layerDash} />;
  });
  const layerLines = map(range(DEPTH + 1), (k) => {
    const lineSize = k === 0 ? 17 : 16;
    const lineColor = k === DEPTH ? HUE.gold : TONES[k % TONES.length];
    const layerText = { y: 34 + k * 31, text: t[`layer${k + 1}`] ?? "", opacity: grow(frame, openAt(k), openAt(k) + 6) } as const;
    return <Line key={k} {...LAYERS_SCENE.layerText} {...layerText} size={lineSize} color={lineColor} />;
  });
  const coreOpacity = round(grow(frame, openAt(DEPTH), openAt(DEPTH) + 8), 2);
  const depthText = { text: t.depthCount ?? "", opacity: grow(frame, 80, 88) } as const;
  const stampGroupOpacity = round(stamp, 2);
  return (
    <svg viewBox={ARF_VIEW} style={FULL_SIZE}>
      {nestedLayers}
      <g opacity={coreOpacity}>
        <circle {...LAYERS_SCENE.coreDot} />
        <text {...LAYERS_SCENE.coreText}>{t.coreNat ?? ""}</text>
      </g>
      {layerLines}
      <Line {...LAYERS_SCENE.depthText} {...depthText} />
      <g opacity={stampGroupOpacity} {...LAYERS_SCENE.stampGroup}>
        <rect {...LAYERS_SCENE.stampPlate} />
        <text {...LAYERS_SCENE.stampText}>{t.forgetStamp ?? ""}</text>
      </g>
    </svg>
  );
}
