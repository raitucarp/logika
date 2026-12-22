"use client";

import React from "react";
import { map, range, round } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { Line } from "./arithmetization-scene-kit";
import { INTEGER_VIEW, HUE } from "./arithmetization-scene-kit-parts";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

/** ½_ℝ ∋ ⅓ ∋ ⟨1_ℤ, 3_ℤ⟩ ∋ {1_ℤ} ∋ 1_ℤ ∋ ⟨1, 0⟩ ∋ {1} ∋ 1: seven braces, then a natural number (stage label `coreNat`). */
const DEPTH = 7;
const centerX = 175;
const centerY = 172;
const TONES = [HUE.gold, HUE.in, HUE.teal, HUE.out];

/** When layer k opens (0 is the real ½_ℝ itself). */
const openAt = (layer: number) => 4 + layer * 10;

const LAYERS_SCENE = {
  layerBox: { fill: "none", strokeWidth: "3" },
  layerText: { x: 370, anchor: "start" },
  coreDot: { cx: centerX, cy: centerY, r: 20, fill: HUE.gold },
  coreText: { x: centerX, y: centerY + 7, textAnchor: "middle", fontSize: "20", fontWeight: "bold", fill: HUE.night },
  depthText: { x: centerX, y: 322, size: 16, color: HUE.muted },
  stampGroup: { transform: `rotate(-6 ${centerX} ${centerY})` },
  stampPlate: {
    x: centerX - 120,
    y: centerY - 26,
    width: 240,
    height: 52,
    rx: 8,
    fill: "rgba(26,23,18,0.82)",
    stroke: HUE.out,
    strokeWidth: "3",
  },
  stampText: { x: centerX, y: centerY + 7, textAnchor: "middle", fontSize: "19", fontWeight: "bold", fill: HUE.out },
} as const;

/**
 * Babak 1: the real ½_ℝ is opened like a parcel wrapped in seven boxes, one brace each, down to a natural number;
 * each layer's line is written beside it. Then a stamp: nobody reasons through these layers; once built, they
 * are forgotten.
 */
export function LayersScene({ frame, labels }: ActionProps) {
  const stamp = grow(frame, 88, 98);
  const renderNestedLayer = (index: number) => {
    const progress = grow(frame, openAt(index), openAt(index) + 8);
    const width = 310 - index * 40;
    const height = 280 - index * 36;
    const layerDash = index % 2 ? "8 5" : undefined;
    const layerBox = {
      x: centerX - width / 2,
      y: centerY - height / 2,
      width,
      height,
      rx: 14 - index,
      opacity: round(progress, 2),
    };
    return (
      <Drawing.Rectangle
        key={index}
        {...layerBox}
        {...LAYERS_SCENE.layerBox}
        stroke={TONES[index % TONES.length]}
        strokeDasharray={layerDash}
      />
    );
  };
  const nestedLayers = map(range(DEPTH), renderNestedLayer);
  const renderLayerLine = (index: number) => {
    const lineSize = index === 0 ? 17 : 16;
    const lineColor = index === DEPTH ? HUE.gold : TONES[index % TONES.length];
    const layerText = {
      y: 34 + index * 31,
      text: labels[`layer${index + 1}`] ?? "",
      opacity: grow(frame, openAt(index), openAt(index) + 6),
    } as const;
    return <Line key={index} {...LAYERS_SCENE.layerText} {...layerText} size={lineSize} color={lineColor} />;
  };
  const layerLines = map(range(DEPTH + 1), renderLayerLine);
  const coreOpacity = round(grow(frame, openAt(DEPTH), openAt(DEPTH) + 8), 2);
  const depthText = { text: labels.depthCount ?? "", opacity: grow(frame, 80, 88) } as const;
  const stampGroupOpacity = round(stamp, 2);
  const coreText = labels.coreNat ?? "";
  const stampText = labels.forgetStamp ?? "";
  return (
    <Drawing.Canvas viewBox={INTEGER_VIEW} style={FULL_SIZE}>
      {nestedLayers}
      <Drawing.Group opacity={coreOpacity}>
        <Drawing.Circle {...LAYERS_SCENE.coreDot} />
        <Drawing.Text {...LAYERS_SCENE.coreText}>{coreText}</Drawing.Text>
      </Drawing.Group>
      {layerLines}
      <Line {...LAYERS_SCENE.depthText} {...depthText} />
      <Drawing.Group opacity={stampGroupOpacity} {...LAYERS_SCENE.stampGroup}>
        <Drawing.Rectangle {...LAYERS_SCENE.stampPlate} />
        <Drawing.Text {...LAYERS_SCENE.stampText}>{stampText}</Drawing.Text>
      </Drawing.Group>
    </Drawing.Canvas>
  );
}
