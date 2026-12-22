"use client";

import React from "react";
import { map, range, round, replace, join } from "lodash-es";
import { decimalsOf } from "@/components/formats/labs/cauchy-sequence";
import { showRational } from "@/components/formats/labs/cauchy-rational";
import * as Drawing from "@/components/ui/Drawing";

export const CAUCHY_VIEW = "0 0 880 330";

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
export const fillLabel = (template = "", slots: Record<string, string | number>) => {
  const fillStageSlot = (whole: string, key: string) => (key in slots ? String(slots[key]) : whole);
  return replace(template, /\{\{(\w+)\}\}/g, fillStageSlot);
};

/** √2 cut off after n decimals, written with a decimal comma: 1, 1,4, 1,41, … */
export const decimalText = (decimalCount: number) => showRational(decimalsOf(decimalCount), ",");

const TAG_TAG_TEXT = {
  dominantBaseline: "middle",
  fontWeight: "bold",
  stroke: HUE.night,
  strokeWidth: 4,
  paintOrder: "stroke",
} as const;

interface TagProps {
  readonly x: number;
  readonly y: number;
  readonly text: string;
  readonly color?: string;
  readonly size?: number;
  readonly anchor?: "start" | "middle" | "end";
}

/** A tag with a dark halo, readable over anything. */
export function Tag({ x, y, text, color = HUE.ink, size = 17, anchor = "middle" }: TagProps) {
  const tagText = { x: round(x, 2), y: round(y, 2) };
  return (
    <Drawing.Text {...tagText} textAnchor={anchor} {...TAG_TAG_TEXT} fontSize={size} fill={color}>
      {text}
    </Drawing.Text>
  );
}

const PLOT_FRAME = {
  tickLabel: { textAnchor: "middle", fontSize: 14, fill: HUE.muted },
  panel: { rx: 10, fill: "rgba(220,188,114,0.06)", stroke: HUE.faint },
} as const;

interface PlotFrameProps {
  readonly x0: number;
  readonly x1: number;
  readonly y0: number;
  readonly y1: number;
  readonly last: number;
}

/** A plot frame of terms against n = 0, …, last, with the n labels under it. */
export function PlotFrame({ x0, x1, y0, y1, last }: PlotFrameProps) {
  const step = (x1 - x0) / last;
  const renderIndex = (index: number) => {
    const tickLabel = { x: round(x0 + index * step, 2), y: y1 + 26 };
    return (
      <Drawing.Text key={index} {...tickLabel} {...PLOT_FRAME.tickLabel}>
        {index}
      </Drawing.Text>
    );
  };
  const tickLabels = map(range(0, last + 1), renderIndex);
  const panel = { x: x0 - 14, y: y0 - 10, width: x1 - x0 + 28, height: y1 - y0 + 20 };
  return (
    <Drawing.Group>
      <Drawing.Rectangle {...panel} {...PLOT_FRAME.panel} />
      {tickLabels}
    </Drawing.Group>
  );
}

const SASANDO_STRING_STRING_LINE = { fill: "none", strokeWidth: 2.5, strokeLinecap: "round" } as const;

interface SasandoStringProps {
  readonly x0: number;
  readonly x1: number;
  readonly y: number;
  readonly amplitude: number;
  readonly frame: number;
  readonly color?: string;
}

/** A sasando string seen side-on: a line that shivers with amplitude `amp` (0 → still). */
export function SasandoString({ x0, x1, y, amplitude, frame, color = HUE.gold }: SasandoStringProps) {
  const createPoint = (index: number) => {
    const progress = index / 40;
    const off = Math.sin(progress * Math.PI) * Math.sin(frame * 1.3) * amplitude;
    return `${round(x0 + progress * (x1 - x0), 2)},${round(y + off, 2)}`;
  };
  const points = map(range(0, 41), createPoint);
  const stringLinePoints = join(points, " ");
  return <Drawing.Polyline points={stringLinePoints} {...SASANDO_STRING_STRING_LINE} stroke={color} />;
}
