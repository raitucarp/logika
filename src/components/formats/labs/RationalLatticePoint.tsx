"use client";

import React from "react";
import { match } from "ts-pattern";
import { IN_TAB_ORDER } from "@/components/ui/attributes";
import { type RationalPair } from "./rational-math";
import type { RationalLattice } from "./use-rational-lattice";
import { BUTTON_ROLE } from "./lab-looks";
import { rational } from "./RationalsLabs.styles";
import { INK, MUTED, GOLD, TEAL, RED, CELL_SIZE, LEFT, TOP, at } from "./RationalLatticeSvg-parts";
import { constant } from "lodash-es";

export const RATIONAL_LATTICE_SVG = {
  forbiddenCross: { stroke: RED, strokeWidth: "2" },
  hitArea: { r: 13, fill: "transparent" },
  pointRing: { className: "rat-ring", r: 10, fill: "none", strokeWidth: "2", opacity: "0" },
  firstRing: { r: 10, fill: "none", stroke: GOLD, strokeWidth: "3", pointerEvents: "none" },
  secondRing: { r: 10, fill: "none", stroke: TEAL, strokeWidth: "3", pointerEvents: "none" },
  upperTag: { color: GOLD, isBelow: false },
  lowerTag: { color: TEAL, isBelow: true },
  columnNumber: { textAnchor: "middle", fontSize: "16", fill: MUTED },
  rowNumber: { x: LEFT - 22, textAnchor: "middle", fontSize: "16" },
  drawing: { className: rational.svg(), role: "group" },
  forbiddenRow: { x: LEFT - CELL_SIZE / 2, height: 22, rx: 8, fill: RED, opacity: "0.14" },
  forbiddenLine: { x1: LEFT - CELL_SIZE / 2, stroke: RED, strokeWidth: "1.5", strokeDasharray: "5 4" },
  columnAxis: { y1: TOP - CELL_SIZE / 2, stroke: MUTED, strokeWidth: "1.2" },
  columnName: { textAnchor: "end", fontSize: "16", fontWeight: "bold", fill: INK },
  rowName: { y: TOP - 16, fontSize: "16", fontWeight: "bold", fill: INK },
} as const;

interface LatticePointProps {
  readonly halfSpan: number;
  readonly pair: RationalPair;
  readonly tone: (pair: RationalPair) => "forbidden" | "gold" | "teal" | "plain";
  readonly pairText: (pair: RationalPair) => string;
  readonly lattice: RationalLattice;
}

/** One pair (a, b) of the lattice. */
export function LatticePoint({ halfSpan, pair, tone, pairText, lattice }: LatticePointProps) {
  const { x, y } = at(halfSpan, pair);
  const pointTone = tone(pair);
  const label = pairText(pair);
  const clickPoint = () => lattice.click(pair);
  const pressPoint = ({ key }: React.KeyboardEvent<SVGGElement>) =>
    (key === "Enter" || key === " ") && lattice.click(pair);
  const pointStroke = pointTone === "forbidden" ? RED : GOLD;
  const pointRadius = pointTone === "plain" ? 3.5 : 6.5;
  const pointFill = match(pointTone)
    .with("gold", constant(GOLD))
    .with("teal", constant(TEAL))
    .otherwise(constant(MUTED));
  const forbiddenCrossPath = `M${x - 4} ${y - 4} L${x + 4} ${y + 4} M${x + 4} ${y - 4} L${x - 4} ${y + 4}`;
  const pointMark =
    pointTone === "forbidden" ? (
      <path d={forbiddenCrossPath} {...RATIONAL_LATTICE_SVG.forbiddenCross} />
    ) : (
      <circle cx={x} cy={y} r={pointRadius} fill={pointFill} />
    );
  return (
    <g
      className={rational.node()}
      role={BUTTON_ROLE}
      tabIndex={IN_TAB_ORDER}
      aria-label={label}
      onClick={clickPoint}
      onKeyDown={pressPoint}
    >
      <circle cx={x} cy={y} {...RATIONAL_LATTICE_SVG.hitArea} />
      <circle {...RATIONAL_LATTICE_SVG.pointRing} cx={x} cy={y} stroke={pointStroke} />
      {pointMark}
    </g>
  );
}
