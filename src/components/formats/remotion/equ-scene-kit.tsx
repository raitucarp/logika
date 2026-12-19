"use client";

import React from "react";
import { round } from "lodash-es";

export const EQU_VIEW = "0 0 880 330";

export const HUE = {
  night: "#1F1610",
  mat: "#5A4128",
  matEdge: "#8A6A44",
  shirt: "#C9563A",
  skin: "#C08A5E",
  china: "#F8F2E6",
  clay: "#B5653A",
  water: "#8FC4CF",
  ink: "#F6F0E4",
  gold: "#EBC163",
  teal: "#49B6C6",
  warn: "#F06449",
  muted: "rgba(246,240,228,0.55)",
};

const GUEST_SVG = {
  halo: { r: 26, fill: "none", stroke: HUE.gold, strokeWidth: "2.5" },
  lap: { rx: 17, ry: 6, fill: "#3A5A6B" },
  body: { width: 20, height: 24, rx: 8 },
  head: { r: 8, fill: HUE.skin },
  cloth: { width: 16, height: 5, rx: 2, fill: "#2F6B4A" },
} as const;

/** A seated guest seen from the front: folded legs, shirt, head and a head cloth; `glow` (0 … 1) rings the guest in gold. */
export function GuestSvg({
  x,
  y,
  glow = 0,
  tone = HUE.shirt,
}: {
  readonly x: number;
  readonly y: number;
  readonly glow?: number;
  readonly tone?: string;
}) {
  const halo = { cx: x, cy: y - 14, opacity: round(glow, 2) };
  const glowRing = glow > 0 ? <circle {...halo} {...GUEST_SVG.halo} /> : null;
  const lapCy = y + 4;
  const body = { x: x - 10, y: y - 22 };
  const headCy = y - 30;
  const cloth = { x: x - 8, y: y - 40 };
  return (
    <g>
      {glowRing}
      <ellipse cx={x} cy={lapCy} {...GUEST_SVG.lap} />
      <rect {...body} {...GUEST_SVG.body} fill={tone} />
      <circle cx={x} cy={headCy} {...GUEST_SVG.head} />
      <rect {...cloth} {...GUEST_SVG.cloth} />
    </g>
  );
}

const PLATE_SVG = {
  glaze: { rx: 13, ry: 5, fill: HUE.china },
  rim: { rx: 8, ry: 2.6, fill: "none", stroke: "#2F5D8A", strokeWidth: "1.2" },
} as const;

/** A plate on the mat. */
export function PlateSvg({ x, y }: { readonly x: number; readonly y: number }) {
  return (
    <g>
      <ellipse cx={x} cy={y} {...PLATE_SVG.glaze} />
      <ellipse cx={x} cy={y} {...PLATE_SVG.rim} />
    </g>
  );
}

const BOWL_SVG_WATER = { rx: 8, ry: 2.5, fill: HUE.water } as const;

/** A kobokan (hand-washing bowl) growing in as `s` goes 0 → 1. */
export function BowlSvg({ x, y, s = 1 }: { readonly x: number; readonly y: number; readonly s?: number }) {
  if (s <= 0) return null;
  const k = round(s, 2);
  const bowlTransform = `translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})`;
  const clayPath = `M${x - 8} ${y - 6} L${x + 8} ${y - 6} L${x + 5} ${y + 2} L${x - 5} ${y + 2} Z`;
  const waterCy = y - 6;
  return (
    <g transform={bowlTransform}>
      <path d={clayPath} fill={HUE.clay} />
      <ellipse cx={x} cy={waterCy} {...BOWL_SVG_WATER} />
    </g>
  );
}

const CELL_SVG = {
  box: { width: 34, height: 28, rx: 7 },
  valueText: { textAnchor: "middle", fontSize: "16", fontWeight: "bold" },
} as const;

/** A labelled number cell of an endless row. */
export function CellSvg({
  x,
  y,
  v,
  tone = "plain",
  opacity = 1,
}: {
  readonly x: number;
  readonly y: number;
  readonly v: string;
  readonly tone?: "plain" | "gold" | "teal";
  readonly opacity?: number;
}) {
  const fill = { plain: "rgba(246,240,228,0.12)", gold: HUE.gold, teal: HUE.teal }[tone];
  const valueFill = tone === "plain" ? HUE.ink : HUE.night;
  const cellOpacity = round(opacity, 2);
  const box = { x: x - 17, y: y - 14 };
  const valueTextY = y + 6;
  return (
    <g opacity={cellOpacity}>
      <rect {...box} {...CELL_SVG.box} fill={fill} />
      <text x={x} y={valueTextY} {...CELL_SVG.valueText} fill={valueFill}>
        {v}
      </text>
    </g>
  );
}

/** A number with a true minus sign. */
export const signed = (v: number) => (v < 0 ? `−${-v}` : String(v));
