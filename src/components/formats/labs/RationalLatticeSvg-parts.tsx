"use client";

import React from "react";
import { round } from "lodash-es";
import { simplest, type RationalPair } from "./rational-math";

export const INK = "var(--ink-secondary)";

export const MUTED = "var(--ink-muted)";

export const GOLD = "var(--accent-gold)";

export const TEAL = "var(--accent-secondary)";

export const RED = "var(--accent-primary)";

export const CELL_SIZE = 28;

export const LEFT = 40;

export const TOP = 34;

/** Where a pair sits: a to the right, b upwards, the origin in the middle. */
export const at = (halfSpan: number, { numerator, denominator }: RationalPair) => ({
  x: LEFT + (numerator + halfSpan) * CELL_SIZE,
  y: TOP + (halfSpan - denominator) * CELL_SIZE,
});

const CLASS_LINE_SHAPE = { strokeWidth: "3", strokeLinecap: "round", opacity: "0.55" } as const;

interface ClassLineProps {
  readonly halfSpan: number;
  readonly pair: RationalPair;
  readonly color: string;
}

/** The class of p as the line through the origin, drawn across the whole window in both directions. */
export function ClassLine({ halfSpan, pair, color }: ClassLineProps) {
  const simplestPair = simplest(pair);
  const stretch = (halfSpan + 0.45) / Math.max(Math.abs(simplestPair.numerator), Math.abs(simplestPair.denominator));
  const from = at(halfSpan, {
    numerator: -simplestPair.numerator * stretch,
    denominator: -simplestPair.denominator * stretch,
  });
  const to = at(halfSpan, {
    numerator: simplestPair.numerator * stretch,
    denominator: simplestPair.denominator * stretch,
  });
  const classLine = { x1: round(from.x, 2), y1: round(from.y, 2), x2: round(to.x, 2), y2: round(to.y, 2) };
  return <line {...classLine} stroke={color} {...CLASS_LINE_SHAPE} />;
}

const TAG = {
  tag: { pointerEvents: "none" },
  tagBox: { height: 24, rx: 8, fill: "var(--bg-surface)", strokeWidth: "2" },
  tagLabel: { textAnchor: "middle", fontSize: "16", fontWeight: "bold", fill: INK },
} as const;

interface TagProps {
  readonly halfSpan: number;
  readonly pair: RationalPair;
  readonly text: string;
  readonly color: string;
  readonly isBelow: boolean;
}

/** A pair's tag beside it (plain text), to the right of points on the left half and to the left of the others. */
export function Tag({ halfSpan, pair, text, color, isBelow }: TagProps) {
  const { x, y } = at(halfSpan, pair);
  const isRight = pair.numerator <= 0;
  const width = text.length * 10 + 14;
  const targetX = isRight ? x + 10 : x - 10 - width;
  const targetY = isBelow ? y + 10 : y - 34;
  const tagLabel = { x: targetX + width / 2, y: targetY + 17 };
  return (
    <g {...TAG.tag}>
      <rect x={targetX} y={targetY} width={width} {...TAG.tagBox} stroke={color} />
      <text {...tagLabel} {...TAG.tagLabel}>
        {text}
      </text>
    </g>
  );
}
