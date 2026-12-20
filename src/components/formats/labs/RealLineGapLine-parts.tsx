"use client";

import React from "react";
import { clamp, constant, round } from "lodash-es";
import { match } from "ts-pattern";
import { type Fraction } from "./real-line-gap-math";
import { wordInk } from "./word-ink";

export const VIEW_HEIGHT = 176;

export const LINE_Y = 112;

export const EDGE = 18;

export const TONE = { inside: "#2a9d8f", negative: "#2a9d8f", bound: "#d49a1f", gap: "#8a7a66" };

export interface RealLineGapLineProps {
  readonly zoom: number;
  readonly candidate: Fraction | null;
  readonly next: Fraction | null;
  readonly words: { candidate: string; improved: string; negative: string; decimalMark: string };
}

export interface MarkerProps {
  readonly x: number;
  readonly row: number;
  readonly text: string;
  readonly tone: string;
  readonly isDashed?: boolean;
  readonly width: number;
}

const isMarkerXBelowEdge = (markerX: number) => markerX < EDGE;

const place = ({ x, row, text, width }: MarkerProps) => {
  const isBeyondRightEdge = (markerX: number) => markerX > width - EDGE;
  const off = match(x)
    .when(isMarkerXBelowEdge, constant(-1))
    .when(isBeyondRightEdge, constant(1))
    .otherwise(constant(0));
  const at = clamp(x, EDGE, width - EDGE);
  const half = Math.min(width / 2 - 4, (text.length + 2) * 4.3);
  return { off, at: round(at, 2), tagX: round(clamp(at, half + 4, width - half - 4), 2), y: 24 + row * 30 };
};

const MARKER_PIN = {
  pin: { strokeWidth: 1.5 },
  pinLine: { y2: LINE_Y - 12 },
} as const;

/** A marker's pointer: a line down from its tag row and a triangle on the ruler (nothing when off the ruler). */
export function MarkerPin(props: MarkerProps) {
  const { off, at, y } = place(props);
  if (off !== 0) return null;
  const pinDash = props.isDashed ? "4 3" : undefined;
  const pinFill = props.isDashed ? "none" : props.tone;
  const pinLineY1 = y + 6;
  const pinTipPath = `M${round(at - 7, 2)} ${LINE_Y - 14} L${round(at + 7, 2)} ${LINE_Y - 14} L${at} ${LINE_Y - 3} Z`;
  return (
    <g stroke={props.tone} {...MARKER_PIN.pin}>
      <line x1={at} y1={pinLineY1} x2={at} {...MARKER_PIN.pinLine} strokeDasharray={pinDash} />
      <path d={pinTipPath} fill={pinFill} />
    </g>
  );
}

const MARKER_TAG_SHAPE = {
  textAnchor: "middle",
  fontSize: 14,
  fontWeight: "bold",
  strokeWidth: 5,
  paintOrder: "stroke",
  className: "stroke-[#f4e7cf] dark:stroke-[#2b2118]",
} as const;

/** A marker's tag in its own row, pushed in from the edges, with a halo so a pointer passing behind it never crosses it. */
export function MarkerTag(props: MarkerProps) {
  const { off, tagX, y } = place(props);
  const text = match(off)
    .with(-1, constant(`◀ ${props.text}`))
    .with(1, constant(`${props.text} ▶`))
    .otherwise(constant(props.text));
  return (
    <text x={tagX} y={y} {...MARKER_TAG_SHAPE} fill={wordInk(props.tone)}>
      {text}
    </text>
  );
}
