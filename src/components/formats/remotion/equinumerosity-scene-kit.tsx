"use client";

import React from "react";
import { round } from "lodash-es";
import * as Drawing from "@/components/ui/Drawing";

export const EQUINUMEROSITY_VIEW = "0 0 880 330";

export const HUE = {
  night: "#1F1610",
  material: "#5A4128",
  materialEdge: "#8A6A44",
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

interface GuestSvgProps {
  readonly x: number;
  readonly y: number;
  readonly glow?: number;
  readonly tone?: string;
}

/** A seated guest seen from the front: folded legs, shirt, head and a head cloth; `glow` (0 … 1) rings the guest in gold. */
export function GuestSvg({ x, y, glow = 0, tone = HUE.shirt }: GuestSvgProps) {
  const halo = { cx: x, cy: y - 14, opacity: round(glow, 2) };
  const glowRing = glow > 0 ? <Drawing.Circle {...halo} {...GUEST_SVG.halo} /> : null;
  const lapCenterY = y + 4;
  const body = { x: x - 10, y: y - 22 };
  const headCenterY = y - 30;
  const cloth = { x: x - 8, y: y - 40 };
  return (
    <Drawing.Group>
      {glowRing}
      <Drawing.Ellipse cx={x} cy={lapCenterY} {...GUEST_SVG.lap} />
      <Drawing.Rectangle {...body} {...GUEST_SVG.body} fill={tone} />
      <Drawing.Circle cx={x} cy={headCenterY} {...GUEST_SVG.head} />
      <Drawing.Rectangle {...cloth} {...GUEST_SVG.cloth} />
    </Drawing.Group>
  );
}

const PLATE_SVG = {
  glaze: { rx: 13, ry: 5, fill: HUE.china },
  rim: { rx: 8, ry: 2.6, fill: "none", stroke: "#2F5D8A", strokeWidth: "1.2" },
} as const;

interface PlateSvgProps {
  readonly x: number;
  readonly y: number;
}

/** A plate on the mat. */
export function PlateSvg({ x, y }: PlateSvgProps) {
  return (
    <Drawing.Group>
      <Drawing.Ellipse cx={x} cy={y} {...PLATE_SVG.glaze} />
      <Drawing.Ellipse cx={x} cy={y} {...PLATE_SVG.rim} />
    </Drawing.Group>
  );
}

const BOWL_SVG_WATER = { rx: 8, ry: 2.5, fill: HUE.water } as const;

interface BowlSvgProps {
  readonly x: number;
  readonly y: number;
  readonly progress?: number;
}

/** A kobokan (hand-washing bowl) growing in as `s` goes 0 → 1. */
export function BowlSvg({ x, y, progress = 1 }: BowlSvgProps) {
  if (progress <= 0) return null;
  const bowlScale = round(progress, 2);
  const bowlTransform = `translate(${x} ${y}) scale(${bowlScale}) translate(${-x} ${-y})`;
  const clayPath = `M${x - 8} ${y - 6} L${x + 8} ${y - 6} L${x + 5} ${y + 2} L${x - 5} ${y + 2} Z`;
  const waterCenterY = y - 6;
  return (
    <Drawing.Group transform={bowlTransform}>
      <Drawing.Path d={clayPath} fill={HUE.clay} />
      <Drawing.Ellipse cx={x} cy={waterCenterY} {...BOWL_SVG_WATER} />
    </Drawing.Group>
  );
}

const CELL_SVG = {
  box: { width: 34, height: 28, rx: 7 },
  valueText: { textAnchor: "middle", fontSize: "16", fontWeight: "bold" },
} as const;

interface CellSvgProps {
  readonly x: number;
  readonly y: number;
  readonly label: string;
  readonly tone?: "plain" | "gold" | "teal";
  readonly opacity?: number;
}

/** A labelled number cell of an endless row. */
export function CellSvg({ x, y, label, tone = "plain", opacity = 1 }: CellSvgProps) {
  const fill = { plain: "rgba(246,240,228,0.12)", gold: HUE.gold, teal: HUE.teal }[tone];
  const valueFill = tone === "plain" ? HUE.ink : HUE.night;
  const cellOpacity = round(opacity, 2);
  const box = { x: x - 17, y: y - 14 };
  const valueTextY = y + 6;
  return (
    <Drawing.Group opacity={cellOpacity}>
      <Drawing.Rectangle {...box} {...CELL_SVG.box} fill={fill} />
      <Drawing.Text x={x} y={valueTextY} {...CELL_SVG.valueText} fill={valueFill}>
        {label}
      </Drawing.Text>
    </Drawing.Group>
  );
}

/** A number with a true minus sign. */
export const signed = (number: number) => (number < 0 ? `−${-number}` : String(number));
