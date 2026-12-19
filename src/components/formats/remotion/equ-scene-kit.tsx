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

/** A seated guest seen from the front: folded legs, shirt, head and a head cloth; `glow` (0 … 1) rings the guest in gold. */
export function GuestSvg({ x, y, glow = 0, tone = HUE.shirt }: { readonly x: number; readonly y: number; readonly glow?: number; readonly tone?: string }) {
  const glowRing = glow > 0 ? <circle cx={x} cy={y - 14} r={26} fill="none" stroke={HUE.gold} strokeWidth="2.5" opacity={round(glow, 2)} /> : null;
  return (
    <g>
      {glowRing}
      <ellipse cx={x} cy={y + 4} rx={17} ry={6} fill="#3A5A6B" />
      <rect x={x - 10} y={y - 22} width={20} height={24} rx={8} fill={tone} />
      <circle cx={x} cy={y - 30} r={8} fill={HUE.skin} />
      <rect x={x - 8} y={y - 40} width={16} height={5} rx={2} fill="#2F6B4A" />
    </g>
  );
}

/** A plate on the mat. */
export function PlateSvg({ x, y }: { readonly x: number; readonly y: number }) {
  return (
    <g>
      <ellipse cx={x} cy={y} rx={13} ry={5} fill={HUE.china} />
      <ellipse cx={x} cy={y} rx={8} ry={2.6} fill="none" stroke="#2F5D8A" strokeWidth="1.2" />
    </g>
  );
}

/** A kobokan (hand-washing bowl) growing in as `s` goes 0 → 1. */
export function BowlSvg({ x, y, s = 1 }: { readonly x: number; readonly y: number; readonly s?: number }) {
  if (s <= 0) return null;
  const k = round(s, 2);
  return (
    <g transform={`translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})`}>
      <path d={`M${x - 8} ${y - 6} L${x + 8} ${y - 6} L${x + 5} ${y + 2} L${x - 5} ${y + 2} Z`} fill={HUE.clay} />
      <ellipse cx={x} cy={y - 6} rx={8} ry={2.5} fill={HUE.water} />
    </g>
  );
}

/** A labelled number cell of an endless row. */
export function CellSvg({ x, y, v, tone = "plain", opacity = 1 }: { readonly x: number; readonly y: number; readonly v: string; readonly tone?: "plain" | "gold" | "teal"; readonly opacity?: number }) {
  const fill = { plain: "rgba(246,240,228,0.12)", gold: HUE.gold, teal: HUE.teal }[tone];
  const valueFill = tone === "plain" ? HUE.ink : HUE.night;
  return (
    <g opacity={round(opacity, 2)}>
      <rect x={x - 17} y={y - 14} width={34} height={28} rx={7} fill={fill} />
      <text x={x} y={y + 6} textAnchor="middle" fontSize="16" fontWeight="bold" fill={valueFill}>{v}</text>
    </g>
  );
}

/** A number with a true minus sign. */
export const signed = (v: number) => (v < 0 ? `−${-v}` : String(v));
