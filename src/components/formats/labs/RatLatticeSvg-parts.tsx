"use client";

import React from "react";
import { round } from "lodash-es";
import { simplest, type RatPair } from "./rat-math";

export const INK = "var(--ink-secondary)";

export const MUTED = "var(--ink-muted)";

export const GOLD = "var(--accent-gold)";

export const TEAL = "var(--accent-secondary)";

export const RED = "var(--accent-primary)";

export const S = 28;

export const LEFT = 40;

export const TOP = 34;

/** Where a pair sits: a to the right, b upwards, the origin in the middle. */
export const at = (n: number, { a, b }: RatPair) => ({ x: LEFT + (a + n) * S, y: TOP + (n - b) * S });

const CLASS_LINE_SHAPE = { strokeWidth: "3", strokeLinecap: "round", opacity: "0.55" } as const;

/** The class of p as the line through the origin, drawn across the whole window in both directions. */
export function ClassLine({ n, p, color }: { readonly n: number; readonly p: RatPair; readonly color: string }) {
  const s = simplest(p);
  const k = (n + 0.45) / Math.max(Math.abs(s.a), Math.abs(s.b));
  const from = at(n, { a: -s.a * k, b: -s.b * k });
  const to = at(n, { a: s.a * k, b: s.b * k });
  const classLine = { x1: round(from.x, 2), y1: round(from.y, 2), x2: round(to.x, 2), y2: round(to.y, 2) };
  return <line {...classLine} stroke={color} {...CLASS_LINE_SHAPE} />;
}

const TAG = {
  tag: { pointerEvents: "none" },
  tagBox: { height: 24, rx: 8, fill: "var(--bg-surface)", strokeWidth: "2" },
  tagLabel: { textAnchor: "middle", fontSize: "16", fontWeight: "bold", fill: INK },
} as const;

/** A pair's tag beside it (plain text), to the right of points on the left half and to the left of the others. */
export function Tag({
  n,
  p,
  text,
  color,
  isBelow,
}: {
  readonly n: number;
  readonly p: RatPair;
  readonly text: string;
  readonly color: string;
  readonly isBelow: boolean;
}) {
  const { x, y } = at(n, p);
  const isRight = p.a <= 0;
  const w = text.length * 10 + 14;
  const tx = isRight ? x + 10 : x - 10 - w;
  const ty = isBelow ? y + 10 : y - 34;
  const tagLabel = { x: tx + w / 2, y: ty + 17 };
  return (
    <g {...TAG.tag}>
      <rect x={tx} y={ty} width={w} {...TAG.tagBox} stroke={color} />
      <text {...tagLabel} {...TAG.tagLabel}>
        {text}
      </text>
    </g>
  );
}
