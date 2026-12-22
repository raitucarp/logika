"use client";

import React from "react";
import { map, range, round } from "lodash-es";
import { teaHex } from "@/components/formats/labs/rational-tea";
import type { KerinciPair } from "@/components/assembly3d/sculpt-kerinci-example";
import * as Drawing from "@/components/ui/Drawing";

export const RATIONAL_VIEW = "0 0 880 330";

export const HUE = {
  night: "#191A10",
  ink: "#F4EEDC",
  muted: "rgba(244,238,220,0.55)",
  faint: "rgba(244,238,220,0.14)",
  leaf: "#7FB45A",
  water: "#7EC3D6",
  gold: "#EBC163",
  teal: "#49B6C6",
  warn: "#F06449",
};

const GLASS_SVG_GLASS = { fill: "rgba(244,238,220,0.08)", stroke: HUE.muted, strokeWidth: "2" } as const;

interface GlassSvgProps {
  readonly x: number;
  readonly y: number;
  readonly pair: KerinciPair;
  readonly fill?: number;
  readonly scale?: number;
}

/** A tea glass seen from the side, filled to `fill` (0 … 1) with the colour of blend p. */
export function GlassSvg({ x, y, pair, fill = 1, scale = 1 }: GlassSvgProps) {
  const width = 44 * scale;
  const height = 70 * scale;
  const level = round(height * 0.82 * Math.max(0, Math.min(1, fill)), 2);
  const juicePath = `M${round(x - width * 0.42 - (width * 0.08 * level) / height, 2)} ${round(y - level, 2)} L${round(x + width * 0.42 + (width * 0.08 * level) / height, 2)} ${round(y - level, 2)} L${x + width * 0.4} ${y - 2} L${x - width * 0.4} ${y - 2} Z`;
  const juiceFill = level > 0 ? <Drawing.Path d={juicePath} fill={teaHex(pair)} /> : null;
  const shadow = { cx: x, cy: y + 3, rx: width * 0.75, ry: 6 * scale };
  const glassPath = `M${x - width / 2} ${y - height} L${x + width / 2} ${y - height} L${x + width * 0.42} ${y} L${x - width * 0.42} ${y} Z`;
  return (
    <Drawing.Group>
      <Drawing.Ellipse {...shadow} fill={HUE.faint} />
      <Drawing.Path d={glassPath} {...GLASS_SVG_GLASS} />
      {juiceFill}
    </Drawing.Group>
  );
}

const MEASURE_ROW = {
  leaf: {
    d: "M0 -11 C9 -6 9 6 0 11 C-9 6 -9 -6 0 -11 Z M0 -9 L0 9",
    fill: HUE.leaf,
    stroke: "#3E6B2A",
    strokeWidth: "1.5",
  },
  drop: { d: "M0 -12 C6 -3 9 2 9 5 C9 10 5 12 0 12 C-5 12 -9 10 -9 5 C-9 2 -6 -3 0 -12 Z", fill: HUE.water },
} as const;

interface MeasureRowProps {
  readonly x: number;
  readonly y: number;
  readonly measureCount: number;
  readonly kind: "leaf" | "water";
  readonly show?: number;
}

/** A row of n tea-leaf measures (green leaves) or water measures (blue drops) centred at x, popping in by `show`. */
export function MeasureRow({ x, y, measureCount, kind, show = 1 }: MeasureRowProps) {
  const gap = 26;
  const x0 = x - ((measureCount - 1) * gap) / 2;
  const renderMeasure = (index: number) => {
    const scale = round(Math.max(0, Math.min(1, show * measureCount - index)), 2);
    if (scale <= 0) return null;
    const centerX = x0 + index * gap;
    const leafTransform = `translate(${centerX} ${y}) scale(${scale})`;
    const dropTransform = `translate(${centerX} ${y}) scale(${scale})`;
    return kind === "leaf" ? (
      <Drawing.Path key={index} transform={leafTransform} {...MEASURE_ROW.leaf} />
    ) : (
      <Drawing.Path key={index} transform={dropTransform} {...MEASURE_ROW.drop} />
    );
  };
  const measures = map(range(measureCount), renderMeasure);
  return <Drawing.Group>{measures}</Drawing.Group>;
}

const LINE_LINE_TEXT = { fontWeight: "bold" } as const;

interface LineProps {
  readonly x: number;
  readonly y: number;
  readonly text: string;
  readonly color?: string;
  readonly size?: number;
  readonly opacity?: number;
  readonly anchor?: "start" | "middle" | "end";
}

/** A centred line of text. */
export function Line({ x, y, text, color = HUE.ink, size = 17, opacity = 1, anchor = "middle" }: LineProps) {
  if (opacity <= 0) return null;
  const lineTextOpacity = round(opacity, 2);
  return (
    <Drawing.Text
      x={x}
      y={y}
      textAnchor={anchor}
      fill={color}
      fontSize={size}
      {...LINE_LINE_TEXT}
      opacity={lineTextOpacity}
    >
      {text}
    </Drawing.Text>
  );
}
