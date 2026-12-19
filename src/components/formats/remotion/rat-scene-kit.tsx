"use client";

import React from "react";
import { map, range, round } from "lodash-es";
import { teaHex } from "@/components/formats/labs/rat-tea";
import type { KerinciPair } from "@/components/assembly3d/sculpt-kerinci-example";

export const RAT_VIEW = "0 0 880 330";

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

/** A tea glass seen from the side, filled to `fill` (0 … 1) with the colour of blend p. */
export function GlassSvg({
  x,
  y,
  p,
  fill = 1,
  scale = 1,
}: {
  readonly x: number;
  readonly y: number;
  readonly p: KerinciPair;
  readonly fill?: number;
  readonly scale?: number;
}) {
  const w = 44 * scale;
  const h = 70 * scale;
  const level = round(h * 0.82 * Math.max(0, Math.min(1, fill)), 2);
  const juicePath = `M${round(x - w * 0.42 - (w * 0.08 * level) / h, 2)} ${round(y - level, 2)} L${round(x + w * 0.42 + (w * 0.08 * level) / h, 2)} ${round(y - level, 2)} L${x + w * 0.4} ${y - 2} L${x - w * 0.4} ${y - 2} Z`;
  const juiceFill = level > 0 ? <path d={juicePath} fill={teaHex(p)} /> : null;
  const shadow = { cx: x, cy: y + 3, rx: w * 0.75, ry: 6 * scale };
  const glassPath = `M${x - w / 2} ${y - h} L${x + w / 2} ${y - h} L${x + w * 0.42} ${y} L${x - w * 0.42} ${y} Z`;
  return (
    <g>
      <ellipse {...shadow} fill={HUE.faint} />
      <path d={glassPath} {...GLASS_SVG_GLASS} />
      {juiceFill}
    </g>
  );
}

const MEASURE_ROW = {
  leaf: { d: "M0 -11 C9 -6 9 6 0 11 C-9 6 -9 -6 0 -11 Z M0 -9 L0 9", fill: HUE.leaf, stroke: "#3E6B2A", strokeWidth: "1.5" },
  drop: { d: "M0 -12 C6 -3 9 2 9 5 C9 10 5 12 0 12 C-5 12 -9 10 -9 5 C-9 2 -6 -3 0 -12 Z", fill: HUE.water },
} as const;

/** A row of n tea-leaf measures (green leaves) or water measures (blue drops) centred at x, popping in by `show`. */
export function MeasureRow({
  x,
  y,
  n,
  kind,
  show = 1,
}: {
  readonly x: number;
  readonly y: number;
  readonly n: number;
  readonly kind: "leaf" | "water";
  readonly show?: number;
}) {
  const gap = 26;
  const x0 = x - ((n - 1) * gap) / 2;
  const measures = map(range(n), (i) => {
    const s = round(Math.max(0, Math.min(1, show * n - i)), 2);
    if (s <= 0) return null;
    const cx = x0 + i * gap;
    const leafTransform = `translate(${cx} ${y}) scale(${s})`;
    const dropTransform = `translate(${cx} ${y}) scale(${s})`;
    return kind === "leaf" ? (
      <path key={i} transform={leafTransform} {...MEASURE_ROW.leaf} />
    ) : (
      <path key={i} transform={dropTransform} {...MEASURE_ROW.drop} />
    );
  });
  return <g>{measures}</g>;
}

const LINE_LINE_TEXT = { fontWeight: "bold" } as const;

/** A centred line of text. */
export function Line({
  x,
  y,
  text,
  color = HUE.ink,
  size = 17,
  opacity = 1,
  anchor = "middle",
}: {
  readonly x: number;
  readonly y: number;
  readonly text: string;
  readonly color?: string;
  readonly size?: number;
  readonly opacity?: number;
  readonly anchor?: "start" | "middle" | "end";
}) {
  if (opacity <= 0) return null;
  const lineTextOpacity = round(opacity, 2);
  return (
    <text x={x} y={y} textAnchor={anchor} fill={color} fontSize={size} {...LINE_LINE_TEXT} opacity={lineTextOpacity}>
      {text}
    </text>
  );
}
