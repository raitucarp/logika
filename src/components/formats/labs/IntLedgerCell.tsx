"use client";

import React from "react";
import { findIndex, isEqual, round } from "lodash-es";
import { match } from "ts-pattern";
import { pairText, sameBox } from "./int-math";
import { PICTURE_ROLE } from "./lab-looks";
import { int } from "./IntegersLabs.styles";
import { CELL, PAD, PICK_FILL, PICK_INK, INK, MUTED } from "./IntLedgerGrid-parts";
import type { IntSlip } from "@/data/schema/integers-lab";

export const INT_LEDGER_GRID = {
  head: { viewBox: "0 0 10 10", refX: "8", refY: "5", markerWidth: "5", markerHeight: "5", orient: "auto" },
  headTip: { d: "M0 0 L10 5 L0 10 z" },
  axisNumbers: { fill: INK, fontSize: "16", fontWeight: "bold", textAnchor: "middle" },
  rowNumber: { x: PAD.l - 20 },
  hoveredClass: { i: 0, isFaint: true },
  pickName: { textAnchor: "middle", fontSize: "16", fontWeight: "bold", pointerEvents: "none" },
  hitArea: { width: CELL, height: CELL, fill: "transparent" },
  slip: { className: "slip", strokeWidth: "1.5" },
  drawing: { className: "h-auto w-full", role: PICTURE_ROLE },
  frame: { x: PAD.l, y: PAD.t, rx: 8, fill: "none", stroke: MUTED, strokeWidth: "1.2", strokeDasharray: "3 4" },
  columnAxis: { textAnchor: "end", fontSize: "15", fontWeight: "bold", fill: INK },
  rowAxis: { x: 16, textAnchor: "middle", fontSize: "15", fontWeight: "bold", fill: INK },
} as const;

interface CellDotProps {
  readonly picks: IntSlip[];
  readonly c: IntSlip;
  readonly onPick: (s: IntSlip) => void;
  readonly onHover: (s: IntSlip | null) => void;
  readonly y: (k: number) => number;
  readonly x: (m: number) => number;
  readonly names: string[];
}

/** One pair (m, n) of the ledger. */
export function CellDot({ picks, c, onPick, onHover, y, x, names }: CellDotProps) {
  const at = findIndex(picks, (p) => isEqual(p, c));
  const lit = findIndex(picks, (p) => sameBox(p, c));
  const isPicked = at >= 0;
  const { fill, opacity } = match({ isPicked, isLit: lit >= 0 })
    .with({ isPicked: true }, () => ({ fill: PICK_FILL[at], opacity: 1 }))
    .with({ isLit: true }, () => ({ fill: PICK_FILL[lit], opacity: 0.6 }))
    .otherwise(() => ({ fill: "var(--bg-surface)", opacity: 1 }));
  const pickCell = () => onPick(c);
  const hoverCell = () => onHover(c);
  const clearHover = () => onHover(null);
  const dotRadius = isPicked ? 13 : 8.5;
  const dotStroke = isPicked ? INK : MUTED;
  const pickNameY = round(y(c.keluar) + 5.5, 2);
  const dotLabel = isPicked ? (
    <text x={x(c.masuk)} y={pickNameY} {...INT_LEDGER_GRID.pickName} fill={PICK_INK[at]}>
      {names[at]}
    </text>
  ) : null;
  const hitArea = { x: x(c.masuk) - CELL / 2, y: y(c.keluar) - CELL / 2 };
  return (
    <g className={int.cellHit()} onClick={pickCell} onMouseEnter={hoverCell} onMouseLeave={clearHover}>
      <title>{pairText(c)}</title>
      <rect {...hitArea} {...INT_LEDGER_GRID.hitArea} />
      <circle
        {...INT_LEDGER_GRID.slip}
        cx={x(c.masuk)}
        cy={y(c.keluar)}
        r={dotRadius}
        fill={fill}
        fillOpacity={opacity}
        stroke={dotStroke}
      />
      {dotLabel}
    </g>
  );
}
