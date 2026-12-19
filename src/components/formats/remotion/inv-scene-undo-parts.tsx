"use client";

import React from "react";
import { map, range } from "lodash-es";
import { TONE_HEX } from "./prop-scene-kit-parts";

const STEP = 70;

const ZERO_X = 300;

const LABEL_X = 52;

export const SIDE_X = 612;

export const xOf = (n: number) => ZERO_X + n * STEP;

const HOP_HOP_LINE = { pathLength: 1, fill: "none", strokeWidth: "3", strokeDasharray: "1" } as const;

/** One hop over (f, +1) or under (g, −1) between two numbers of a strip, drawn as it grows. */
export function Hop({
  a,
  b,
  y,
  p,
  isUnder,
}: {
  readonly a: number;
  readonly b: number;
  readonly y: number;
  readonly p: number;
  readonly isUnder: boolean;
}) {
  const s = isUnder ? 1 : -1;
  const [x1, x2] = [xOf(a), xOf(b)];
  const hopColor = isUnder ? TONE_HEX.gold : TONE_HEX.teal;
  const hopLine = { d: `M${x1} ${y + s * 18} Q${(x1 + x2) / 2} ${y + s * 58} ${x2} ${y + s * 20}`, strokeDashoffset: 1 - p };
  return <path {...hopLine} {...HOP_HOP_LINE} stroke={hopColor} />;
}

const STRIP = {
  disc: { r: 18, fill: "#13202e", stroke: TONE_HEX.teal, strokeWidth: "2.5" },
  numberText: { textAnchor: "middle", fill: TONE_HEX.base, fontSize: "17", fontWeight: "bold" },
  stripText: { x: LABEL_X, textAnchor: "middle", fill: TONE_HEX.gold, fontSize: "24", fontWeight: "bold" },
} as const;

/** A strip of numbers with its name, every number a dark disc. */
export function Strip({ from, to, y, label }: { readonly from: number; readonly to: number; readonly y: number; readonly label?: string }) {
  const stripDots = map(range(from, to + 1), (n) => {
    const numberTextY = y + 6;
    return (
      <g key={n}>
        <circle cx={xOf(n)} cy={y} {...STRIP.disc} />
        <text x={xOf(n)} y={numberTextY} {...STRIP.numberText}>
          {n}
        </text>
      </g>
    );
  });
  const stripTextY = y + 8;
  return (
    <g>
      <text {...STRIP.stripText} y={stripTextY}>
        {label}
      </text>
      {stripDots}
    </g>
  );
}
