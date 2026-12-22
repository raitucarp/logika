"use client";

import React from "react";
import { join, map, range, round, split, toNumber } from "lodash-es";
import { HUE } from "./equinumerosity-scene-kit";
import * as Drawing from "@/components/ui/Drawing";

const ROWS = 4;

const rowY = (index: number) => 92 + index * 42;

const SUBS = "₀₁₂₃₄₅₆₇₈₉";

const toSubscriptDigit = (digit: string) => SUBS[toNumber(digit)];

/** A member name with a subscript index, e.g. t₃. */
const named = (prefix: string, index: number) =>
  `${prefix}${join(map(split(String(index), ""), toSubscriptDigit), "")}`;

const COLUMN = {
  slot: { width: 44, height: 28, rx: 14, fill: "rgba(246,240,228,0.14)", stroke: HUE.muted },
  slotText: { textAnchor: "middle", fill: HUE.ink, fontSize: "16", fontWeight: "bold" },
  captionText: { y: 66, textAnchor: "middle", fill: HUE.gold, fontSize: "17", fontWeight: "bold" },
} as const;

interface ColumnProps {
  readonly x: number;
  readonly prefix: string;
  readonly caption: string;
  readonly opacity?: number;
}

export function Column({ x, prefix, caption, opacity = 1 }: ColumnProps) {
  const renderSlot = (row: number) => {
    const slot = { x: x - 22, y: rowY(row) - 14 };
    const slotTextY = rowY(row) + 6;
    return (
      <Drawing.Group key={row}>
        <Drawing.Rectangle {...slot} {...COLUMN.slot} />
        <Drawing.Text x={x} y={slotTextY} {...COLUMN.slotText}>
          {named(prefix, row + 1)}
        </Drawing.Text>
      </Drawing.Group>
    );
  };
  const slots = map(range(ROWS), renderSlot);
  const columnOpacity = round(opacity, 2);
  return (
    <Drawing.Group opacity={columnOpacity}>
      <Drawing.Text x={x} {...COLUMN.captionText}>
        {caption}
      </Drawing.Text>
      {slots}
    </Drawing.Group>
  );
}

const CORDS_CORD = { strokeWidth: "2.5" } as const;

interface CordsProps {
  readonly x1: number;
  readonly x2: number;
  readonly opacity: number;
  readonly isGold?: boolean;
}

/** Cords from column x1 to column x2, row i to row i, arrowheads at the x2 end. */
export function Cords({ x1, x2, opacity, isGold = false }: CordsProps) {
  if (opacity <= 0) return null;
  const direction = x2 > x1 ? 1 : -1;
  const renderCord = (row: number) => {
    const cordColor = isGold ? HUE.gold : HUE.teal;
    const cordHead = `url(#${isGold ? "equArrowGold" : "equArrow"})`;
    const cord = { x1: x1 + direction * 24, y1: rowY(row), x2: x2 - direction * 28, y2: rowY(row) };
    return <Drawing.Line key={row} {...cord} stroke={cordColor} {...CORDS_CORD} markerEnd={cordHead} />;
  };
  const cords = map(range(ROWS), renderCord);
  const cordGroupOpacity = round(opacity, 2);
  return <Drawing.Group opacity={cordGroupOpacity}>{cords}</Drawing.Group>;
}
