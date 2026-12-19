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

const CARVED_SQUARE = {
  panelGround: { fillOpacity: 0.78, stroke: "#1D1712", strokeWidth: 3 },
  panelBorder: { fill: "none", strokeWidth: 2 },
  sun: { fill: "#1D1712", fillOpacity: 0.55, strokeWidth: 2 },
} as const;

/** A carved Toraja panel seen from above: a coloured ground, a black-and-yellow border and a sun disc. */
export function CarvedSquare({
  x,
  y,
  w,
  ground,
  accent,
  opacity = 1,
}: {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly ground: string;
  readonly accent: string;
  readonly opacity?: number;
}) {
  const r = round(w * 0.16, 2);
  const panelOpacity = round(opacity, 2);
  const panelGround = { x: round(x, 2), y: round(y, 2), width: round(w, 2), height: round(w, 2) };
  const panelBorder = { x: round(x + 5, 2), y: round(y + 5, 2), width: round(w - 10, 2), height: round(w - 10, 2) };
  const sun = { cx: round(x + w / 2, 2), cy: round(y + w / 2, 2), r };
  return (
    <g opacity={panelOpacity}>
      <rect {...panelGround} fill={ground} {...CARVED_SQUARE.panelGround} />
      <rect {...panelBorder} {...CARVED_SQUARE.panelBorder} stroke={accent} />
      <circle {...sun} {...CARVED_SQUARE.sun} stroke={accent} />
    </g>
  );
}

const TAG_TAG_TEXT = { dominantBaseline: "middle", fontWeight: "bold", stroke: HUE.night, strokeWidth: 4, paintOrder: "stroke" } as const;

/** A tag with a dark halo, readable over any panel. */
export function Tag({
  x,
  y,
  text,
  color = HUE.ink,
  size = 17,
  anchor = "middle",
}: {
  readonly x: number;
  readonly y: number;
  readonly text: string;
  readonly color?: string;
  readonly size?: number;
  readonly anchor?: "start" | "middle" | "end";
}) {
  const tagText = { x: round(x, 2), y: round(y, 2) };
  return (
    <text {...tagText} textAnchor={anchor} {...TAG_TAG_TEXT} fontSize={size} fill={color}>
      {text}
    </text>
  );
}

const PLANK_FLOOR = {
  seam: { stroke: HUE.seam, strokeWidth: 1 },
  floor: { fill: HUE.plank, stroke: HUE.wood, strokeWidth: 3 },
} as const;

/** A plank floor of side w with an m × m grid of seams. */
export function PlankFloor({ x, y, w, m }: { readonly x: number; readonly y: number; readonly w: number; readonly m: number }) {
  const u = w / m;
  const seamLines = map(range(1, m), (i) => {
    const acrossSeam = { x1: round(x + i * u, 2), y1: y, x2: round(x + i * u, 2), y2: y + w };
    const downSeam = { x1: x, y1: round(y + i * u, 2), x2: x + w, y2: round(y + i * u, 2) };
    return (
      <g key={i} {...PLANK_FLOOR.seam}>
        <line {...acrossSeam} />
        <line {...downSeam} />
      </g>
    );
  });
  return (
    <g>
      <rect x={x} y={y} width={w} height={w} {...PLANK_FLOOR.floor} />
      {seamLines}
    </g>
  );
}
