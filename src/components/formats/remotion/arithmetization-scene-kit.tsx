"use client";

import React from "react";
import { map, round, startsWith, split } from "lodash-es";
import { HUE } from "./integer-scene-kit-parts";
import * as Drawing from "@/components/ui/Drawing";

const CARD = {
  plate: { height: 40, rx: 10, fill: "rgba(246,240,228,0.06)", strokeWidth: "2" },
  label: { textAnchor: "middle", fontWeight: "bold" },
} as const;

interface CardProps {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly text: string;
  readonly color?: string;
  readonly border?: string;
  readonly size?: number;
  readonly opacity?: number;
}

/** A rounded card with a line of text, for a set, a number or a verdict. */
export function Card({
  x,
  y,
  width,
  text,
  color = HUE.ink,
  border = "rgba(246,240,228,0.25)",
  size = 17,
  opacity = 1,
}: CardProps) {
  if (opacity <= 0) return null;
  const cardOpacity = round(opacity, 2);
  const plate = { x: x - width / 2, y: y - 20, width };
  const labelY = y + 6;
  return (
    <Drawing.Group opacity={cardOpacity}>
      <Drawing.Rectangle {...plate} {...CARD.plate} stroke={border} />
      <Drawing.Text x={x} y={labelY} {...CARD.label} fontSize={size} fill={color}>
        {subSpans(text)}
      </Drawing.Text>
    </Drawing.Group>
  );
}

const SUB_SPANS_MARK = { baselineShift: "sub", fontSize: "68%" } as const;

const createSubSpan = (part: string, index: number) =>
  startsWith(part, "_") ? (
    <tspan key={index} {...SUB_SPANS_MARK}>
      {part.slice(1)}
    </tspan>
  ) : (
    <tspan key={index}>{part}</tspan>
  );

/** Text whose `_ℤ`, `_ℚ`, `_ℝ`, `_∼`, `_∽` marks are drawn as subscripts, e.g. "7_ℤ" or "[0, 0]_∼". */
export function subSpans(text: string) {
  return map(split(text, /(_[ℤℚℝ∼∽])/u), createSubSpan);
}

const LINE_SHAPE = { fontWeight: "bold" } as const;

interface LineProps {
  readonly x: number;
  readonly y: number;
  readonly text: string;
  readonly size?: number;
  readonly color?: string;
  readonly anchor?: "start" | "middle" | "end";
  readonly opacity?: number;
}

/** A plain text line with subscripts, faded in by `opacity`. */
export function Line({ x, y, text, size = 17, color = HUE.ink, anchor = "middle", opacity = 1 }: LineProps) {
  if (opacity <= 0) return null;
  const lineOpacity = round(opacity, 2);
  return (
    <Drawing.Text x={x} y={y} textAnchor={anchor} fontSize={size} {...LINE_SHAPE} fill={color} opacity={lineOpacity}>
      {subSpans(text)}
    </Drawing.Text>
  );
}
