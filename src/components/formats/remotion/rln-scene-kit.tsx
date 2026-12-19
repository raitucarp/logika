"use client";

import React from "react";
import { map, range, round } from "lodash-es";

export const RLN_VIEW = "0 0 880 330";

export const HUE = {
  night: "#1E1712",
  wood: "#7A5232",
  plank: "#C9A06A",
  seam: "rgba(42,26,14,0.45)",
  red: "#B8392C",
  yellow: "#E2B23C",
  overlap: "#E98A3A",
  open: "#49B6C6",
  bamboo: "#D9B66A",
  ink: "#F6F0E4",
  gold: "#EBC163",
  teal: "#49B6C6",
  muted: "rgba(246,240,228,0.55)",
};

/** Fills `{{slot}}` placeholders of a stage label. */
export const fillLabel = (template = "", slots: Record<string, string | number>) =>
  template.replace(/\{\{(\w+)\}\}/g, (whole, key: string) => (key in slots ? String(slots[key]) : whole));

/** A carved Toraja panel seen from above: a coloured ground, a black-and-yellow border and a sun disc. */
export function CarvedSquare({ x, y, w, ground, accent, opacity = 1 }: { readonly x: number; readonly y: number; readonly w: number; readonly ground: string; readonly accent: string; readonly opacity?: number }) {
  const r = round(w * 0.16, 2);
  return (
    <g opacity={round(opacity, 2)}>
      <rect x={round(x, 2)} y={round(y, 2)} width={round(w, 2)} height={round(w, 2)} fill={ground} fillOpacity={0.78} stroke="#1D1712" strokeWidth={3} />
      <rect x={round(x + 5, 2)} y={round(y + 5, 2)} width={round(w - 10, 2)} height={round(w - 10, 2)} fill="none" stroke={accent} strokeWidth={2} />
      <circle cx={round(x + w / 2, 2)} cy={round(y + w / 2, 2)} r={r} fill="#1D1712" fillOpacity={0.55} stroke={accent} strokeWidth={2} />
    </g>
  );
}

/** A tag with a dark halo, readable over any panel. */
export function Tag({ x, y, text, color = HUE.ink, size = 17, anchor = "middle" }: { readonly x: number; readonly y: number; readonly text: string; readonly color?: string; readonly size?: number; readonly anchor?: "start" | "middle" | "end" }) {
  return (
    <text x={round(x, 2)} y={round(y, 2)} textAnchor={anchor} dominantBaseline="middle" fontSize={size} fontWeight="bold" fill={color} stroke={HUE.night} strokeWidth={4} paintOrder="stroke">
      {text}
    </text>
  );
}

/** A plank floor of side w with an m × m grid of seams. */
export function PlankFloor({ x, y, w, m }: { readonly x: number; readonly y: number; readonly w: number; readonly m: number }) {
  const u = w / m;
  const seamLines = map(range(1, m), (i) => (
    <g key={i} stroke={HUE.seam} strokeWidth={1}>
      <line x1={round(x + i * u, 2)} y1={y} x2={round(x + i * u, 2)} y2={y + w} />
      <line x1={x} y1={round(y + i * u, 2)} x2={x + w} y2={round(y + i * u, 2)} />
    </g>
  ));
  return (
    <g>
      <rect x={x} y={y} width={w} height={w} fill={HUE.plank} stroke={HUE.wood} strokeWidth={3} />
      {seamLines}
    </g>
  );
}
