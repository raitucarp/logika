"use client";

import React from "react";
import { findIndex, isEqual, round } from "lodash-es";
import { match } from "ts-pattern";
import { pairText, sameBox } from "./integer-math";
import { PICTURE_ROLE } from "./lab-looks";
import { integer } from "./IntegersLabs.styles";
import { CELL, PAD, PICK_FILL, PICK_INK, INK, MUTED } from "./IntegerLedgerGrid-parts";
import type { IntegerSlip } from "@/data/schema/integers-lab";

export const INTEGER_LEDGER_GRID = {
  head: { viewBox: "0 0 10 10", refX: "8", refY: "5", markerWidth: "5", markerHeight: "5", orient: "auto" },
  headTip: { d: "M0 0 L10 5 L0 10 z" },
  axisNumbers: { fill: INK, fontSize: "16", fontWeight: "bold", textAnchor: "middle" },
  rowNumber: { x: PAD.left - 20 },
  hoveredClass: { pickIndex: 0, isFaint: true },
  pickName: { textAnchor: "middle", fontSize: "16", fontWeight: "bold", pointerEvents: "none" },
  hitArea: { width: CELL, height: CELL, fill: "transparent" },
  slip: { className: "slip", strokeWidth: "1.5" },
  drawing: { className: "h-auto w-full", role: PICTURE_ROLE },
  frame: { x: PAD.left, y: PAD.top, rx: 8, fill: "none", stroke: MUTED, strokeWidth: "1.2", strokeDasharray: "3 4" },
  columnAxis: { textAnchor: "end", fontSize: "15", fontWeight: "bold", fill: INK },
  rowAxis: { x: 16, textAnchor: "middle", fontSize: "15", fontWeight: "bold", fill: INK },
} as const;

interface CellDotProps {
  readonly picks: IntegerSlip[];
  readonly slip: IntegerSlip;
  readonly onPick: (slip: IntegerSlip) => void;
  readonly onHover: (slip: IntegerSlip | null) => void;
  readonly y: (keluar: number) => number;
  readonly x: (masuk: number) => number;
  readonly names: string[];
}

const otherwiseUnlit = () => ({ fill: "var(--bg-surface)", opacity: 1 });

/** One pair (m, n) of the ledger. */
export function CellDot({ picks, slip, onPick, onHover, y, x, names }: CellDotProps) {
  const isEqualPick = (pick: IntegerSlip) => isEqual(pick, slip);
  const at = findIndex(picks, isEqualPick);
  const isInSameBox = (pick: IntegerSlip) => sameBox(pick, slip);
  const lit = findIndex(picks, isInSameBox);
  const isPicked = at >= 0;
  const whenPicked = () => ({ fill: PICK_FILL[at], opacity: 1 });
  const whenLit = () => ({ fill: PICK_FILL[lit], opacity: 0.6 });
  const { fill, opacity } = match({ isPicked, isLit: lit >= 0 })
    .with({ isPicked: true }, whenPicked)
    .with({ isLit: true }, whenLit)
    .otherwise(otherwiseUnlit);
  const pickCell = () => onPick(slip);
  const hoverCell = () => onHover(slip);
  const clearHover = () => onHover(null);
  const dotRadius = isPicked ? 13 : 8.5;
  const dotStroke = isPicked ? INK : MUTED;
  const pickNameY = round(y(slip.keluar) + 5.5, 2);
  const dotLabel = isPicked ? (
    <text x={x(slip.masuk)} y={pickNameY} {...INTEGER_LEDGER_GRID.pickName} fill={PICK_INK[at]}>
      {names[at]}
    </text>
  ) : null;
  const hitArea = { x: x(slip.masuk) - CELL / 2, y: y(slip.keluar) - CELL / 2 };
  return (
    <g className={integer.cellHit()} onClick={pickCell} onMouseEnter={hoverCell} onMouseLeave={clearHover}>
      <title>{pairText(slip)}</title>
      <rect {...hitArea} {...INTEGER_LEDGER_GRID.hitArea} />
      <circle
        {...INTEGER_LEDGER_GRID.slip}
        cx={x(slip.masuk)}
        cy={y(slip.keluar)}
        r={dotRadius}
        fill={fill}
        fillOpacity={opacity}
        stroke={dotStroke}
      />
      {dotLabel}
    </g>
  );
}
