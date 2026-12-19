"use client";

import React from "react";
import { join, map, range, round, split, toNumber } from "lodash-es";
import { HUE } from "./equ-scene-kit";

const ROWS = 4;

const rowY = (i: number) => 92 + i * 42;

const SUBS = "₀₁₂₃₄₅₆₇₈₉";

/** A member name with a subscript index, e.g. t₃. */
const named = (prefix: string, i: number) =>
  `${prefix}${join(
    map(split(String(i), ""), (d) => SUBS[toNumber(d)]),
    "",
  )}`;

const COLUMN = {
  slot: { width: 44, height: 28, rx: 14, fill: "rgba(246,240,228,0.14)", stroke: HUE.muted },
  slotText: { textAnchor: "middle", fill: HUE.ink, fontSize: "16", fontWeight: "bold" },
  captionText: { y: 66, textAnchor: "middle", fill: HUE.gold, fontSize: "17", fontWeight: "bold" },
} as const;

export function Column({
  x,
  prefix,
  caption,
  opacity = 1,
}: {
  readonly x: number;
  readonly prefix: string;
  readonly caption: string;
  readonly opacity?: number;
}) {
  const slots = map(range(ROWS), (i) => {
    const slot = { x: x - 22, y: rowY(i) - 14 };
    const slotTextY = rowY(i) + 6;
    return (
      <g key={i}>
        <rect {...slot} {...COLUMN.slot} />
        <text x={x} y={slotTextY} {...COLUMN.slotText}>
          {named(prefix, i + 1)}
        </text>
      </g>
    );
  });
  const columnOpacity = round(opacity, 2);
  return (
    <g opacity={columnOpacity}>
      <text x={x} {...COLUMN.captionText}>
        {caption}
      </text>
      {slots}
    </g>
  );
}

const CORDS_CORD = { strokeWidth: "2.5" } as const;

/** Cords from column x1 to column x2, row i to row i, arrowheads at the x2 end. */
export function Cords({
  x1,
  x2,
  opacity,
  isGold = false,
}: {
  readonly x1: number;
  readonly x2: number;
  readonly opacity: number;
  readonly isGold?: boolean;
}) {
  if (opacity <= 0) return null;
  const dir = x2 > x1 ? 1 : -1;
  const cords = map(range(ROWS), (i) => {
    const cordColor = isGold ? HUE.gold : HUE.teal;
    const cordHead = `url(#${isGold ? "equArrowGold" : "equArrow"})`;
    const cord = { x1: x1 + dir * 24, y1: rowY(i), x2: x2 - dir * 28, y2: rowY(i) };
    return <line key={i} {...cord} stroke={cordColor} {...CORDS_CORD} markerEnd={cordHead} />;
  });
  const cordGroupOpacity = round(opacity, 2);
  return <g opacity={cordGroupOpacity}>{cords}</g>;
}
