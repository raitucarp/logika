"use client";

import React from "react";
import { map, range, round } from "lodash-es";
import { decimalsOf } from "@/components/formats/labs/cau-seq";
import { showRat } from "@/components/formats/labs/cau-rat";

export const CAU_VIEW = "0 0 880 330";

export const HUE = {
  night: "#1D1A14",
  lontar: "#DCBC72",
  bamboo: "#D9B66A",
  ink: "#F6F0E4",
  muted: "rgba(246,240,228,0.55)",
  faint: "rgba(246,240,228,0.18)",
  gold: "#EBC163",
  teal: "#49B6C6",
  coral: "#F06449",
  green: "#6CC08B",
};

/** Fills `{{slot}}` placeholders of a stage label. */
export const fillLabel = (template = "", slots: Record<string, string | number>) =>
  template.replace(/\{\{(\w+)\}\}/g, (whole, key: string) => (key in slots ? String(slots[key]) : whole));

/** √2 cut off after n decimals, written with a decimal comma: 1, 1,4, 1,41, … */
export const decimalText = (n: number) => showRat(decimalsOf(n), ",");

const TAG_TAG_TEXT = { dominantBaseline: "middle", fontWeight: "bold", stroke: HUE.night, strokeWidth: 4, paintOrder: "stroke" } as const;

/** A tag with a dark halo, readable over anything. */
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

const PLOT_FRAME = {
  tickLabel: { textAnchor: "middle", fontSize: 14, fill: HUE.muted },
  panel: { rx: 10, fill: "rgba(220,188,114,0.06)", stroke: HUE.faint },
} as const;

/** A plot frame of terms against n = 0, …, last, with the n labels under it. */
export function PlotFrame({
  x0,
  x1,
  y0,
  y1,
  last,
}: {
  readonly x0: number;
  readonly x1: number;
  readonly y0: number;
  readonly y1: number;
  readonly last: number;
}) {
  const step = (x1 - x0) / last;
  const tickLabels = map(range(0, last + 1), (n) => {
    const tickLabel = { x: round(x0 + n * step, 2), y: y1 + 26 };
    return (
      <text key={n} {...tickLabel} {...PLOT_FRAME.tickLabel}>
        {n}
      </text>
    );
  });
  const panel = { x: x0 - 14, y: y0 - 10, width: x1 - x0 + 28, height: y1 - y0 + 20 };
  return (
    <g>
      <rect {...panel} {...PLOT_FRAME.panel} />
      {tickLabels}
    </g>
  );
}

const SASANDO_STRING_STRING_LINE = { fill: "none", strokeWidth: 2.5, strokeLinecap: "round" } as const;

/** A sasando string seen side-on: a line that shivers with amplitude `amp` (0 → still). */
export function SasandoString({
  x0,
  x1,
  y,
  amp,
  frame,
  color = HUE.gold,
}: {
  readonly x0: number;
  readonly x1: number;
  readonly y: number;
  readonly amp: number;
  readonly frame: number;
  readonly color?: string;
}) {
  const pts = map(range(0, 41), (i) => {
    const s = i / 40;
    const off = Math.sin(s * Math.PI) * Math.sin(frame * 1.3) * amp;
    return `${round(x0 + s * (x1 - x0), 2)},${round(y + off, 2)}`;
  });
  const stringLinePoints = pts.join(" ");
  return <polyline points={stringLinePoints} {...SASANDO_STRING_STRING_LINE} stroke={color} />;
}
