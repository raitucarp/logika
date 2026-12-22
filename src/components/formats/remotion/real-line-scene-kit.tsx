"use client";

import React from "react";
import { map, range, round, replace } from "lodash-es";
import * as Drawing from "@/components/ui/Drawing";

export const REAL_LINE_VIEW = "0 0 880 330";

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
export const fillLabel = (template = "", slots: Record<string, string | number>) => {
  const fillStageSlot = (whole: string, key: string) => (key in slots ? String(slots[key]) : whole);
  return replace(template, /\{\{(\w+)\}\}/g, fillStageSlot);
};

const CARVED_SQUARE = {
  panelGround: { fillOpacity: 0.78, stroke: "#1D1712", strokeWidth: 3 },
  panelBorder: { fill: "none", strokeWidth: 2 },
  sun: { fill: "#1D1712", fillOpacity: 0.55, strokeWidth: 2 },
} as const;

interface CarvedSquareProps {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly ground: string;
  readonly accent: string;
  readonly opacity?: number;
}

/** A carved Toraja panel seen from above: a coloured ground, a black-and-yellow border and a sun disc. */
export function CarvedSquare({ x, y, width, ground, accent, opacity = 1 }: CarvedSquareProps) {
  const radius = round(width * 0.16, 2);
  const panelOpacity = round(opacity, 2);
  const panelGround = { x: round(x, 2), y: round(y, 2), width: round(width, 2), height: round(width, 2) };
  const panelBorder = {
    x: round(x + 5, 2),
    y: round(y + 5, 2),
    width: round(width - 10, 2),
    height: round(width - 10, 2),
  };
  const sun = { cx: round(x + width / 2, 2), cy: round(y + width / 2, 2), r: radius };
  return (
    <Drawing.Group opacity={panelOpacity}>
      <Drawing.Rectangle {...panelGround} fill={ground} {...CARVED_SQUARE.panelGround} />
      <Drawing.Rectangle {...panelBorder} {...CARVED_SQUARE.panelBorder} stroke={accent} />
      <Drawing.Circle {...sun} {...CARVED_SQUARE.sun} stroke={accent} />
    </Drawing.Group>
  );
}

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

/** A tag with a dark halo, readable over any panel. */
export function Tag({ x, y, text, color = HUE.ink, size = 17, anchor = "middle" }: TagProps) {
  const tagText = { x: round(x, 2), y: round(y, 2) };
  return (
    <Drawing.Text {...tagText} textAnchor={anchor} {...TAG_TAG_TEXT} fontSize={size} fill={color}>
      {text}
    </Drawing.Text>
  );
}

const PLANK_FLOOR = {
  seam: { stroke: HUE.seam, strokeWidth: 1 },
  floor: { fill: HUE.plank, stroke: HUE.wood, strokeWidth: 3 },
} as const;

interface PlankFloorProps {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly plankCount: number;
}

/** A plank floor of side w with an m × m grid of seams. */
export function PlankFloor({ x, y, width, plankCount }: PlankFloorProps) {
  const plankWidth = width / plankCount;
  const renderSeamLine = (index: number) => {
    const acrossSeam = {
      x1: round(x + index * plankWidth, 2),
      y1: y,
      x2: round(x + index * plankWidth, 2),
      y2: y + width,
    };
    const downSeam = {
      x1: x,
      y1: round(y + index * plankWidth, 2),
      x2: x + width,
      y2: round(y + index * plankWidth, 2),
    };
    return (
      <Drawing.Group key={index} {...PLANK_FLOOR.seam}>
        <Drawing.Line {...acrossSeam} />
        <Drawing.Line {...downSeam} />
      </Drawing.Group>
    );
  };
  const seamLines = map(range(1, plankCount), renderSeamLine);
  return (
    <Drawing.Group>
      <Drawing.Rectangle x={x} y={y} width={width} height={width} {...PLANK_FLOOR.floor} />
      {seamLines}
    </Drawing.Group>
  );
}
