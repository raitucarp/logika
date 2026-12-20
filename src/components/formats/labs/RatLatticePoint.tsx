"use client";

import React from "react";
import { match } from "ts-pattern";
import { IN_TAB_ORDER } from "@/components/ui/attributes";
import { type RatPair } from "./rat-math";
import type { RatLattice } from "./use-rat-lattice";
import { BUTTON_ROLE } from "./lab-looks";
import { rat } from "./RationalsLabs.styles";
import { INK, MUTED, GOLD, TEAL, RED, S, LEFT, TOP, at } from "./RatLatticeSvg-parts";

export const RAT_LATTICE_SVG = {
  forbiddenCross: { stroke: RED, strokeWidth: "2" },
  hitArea: { r: 13, fill: "transparent" },
  pointRing: { className: "rat-ring", r: 10, fill: "none", strokeWidth: "2", opacity: "0" },
  firstRing: { r: 10, fill: "none", stroke: GOLD, strokeWidth: "3", pointerEvents: "none" },
  secondRing: { r: 10, fill: "none", stroke: TEAL, strokeWidth: "3", pointerEvents: "none" },
  upperTag: { color: GOLD, isBelow: false },
  lowerTag: { color: TEAL, isBelow: true },
  columnNumber: { textAnchor: "middle", fontSize: "16", fill: MUTED },
  rowNumber: { x: LEFT - 22, textAnchor: "middle", fontSize: "16" },
  drawing: { className: rat.svg(), role: "group" },
  forbiddenRow: { x: LEFT - S / 2, height: 22, rx: 8, fill: RED, opacity: "0.14" },
  forbiddenLine: { x1: LEFT - S / 2, stroke: RED, strokeWidth: "1.5", strokeDasharray: "5 4" },
  columnAxis: { y1: TOP - S / 2, stroke: MUTED, strokeWidth: "1.2" },
  columnName: { textAnchor: "end", fontSize: "16", fontWeight: "bold", fill: INK },
  rowName: { y: TOP - 16, fontSize: "16", fontWeight: "bold", fill: INK },
} as const;

interface LatticePointProps {
  readonly n: number;
  readonly p: RatPair;
  readonly tone: (p: RatPair) => "forbidden" | "gold" | "teal" | "plain";
  readonly pairText: (p: RatPair) => string;
  readonly lattice: RatLattice;
}

/** One pair (a, b) of the lattice. */
export function LatticePoint({ n, p, tone, pairText, lattice }: LatticePointProps) {
  const { x, y } = at(n, p);
  const t = tone(p);
  const label = pairText(p);
  const clickPoint = () => lattice.click(p);
  const pressPoint = ({ key }: React.KeyboardEvent<SVGGElement>) => (key === "Enter" || key === " ") && lattice.click(p);
  const pointStroke = t === "forbidden" ? RED : GOLD;
  const pointRadius = t === "plain" ? 3.5 : 6.5;
  const pointFill = match(t)
    .with("gold", () => GOLD)
    .with("teal", () => TEAL)
    .otherwise(() => MUTED);
  const forbiddenCrossPath = `M${x - 4} ${y - 4} L${x + 4} ${y + 4} M${x + 4} ${y - 4} L${x - 4} ${y + 4}`;
  const pointMark =
    t === "forbidden" ? (
      <path d={forbiddenCrossPath} {...RAT_LATTICE_SVG.forbiddenCross} />
    ) : (
      <circle cx={x} cy={y} r={pointRadius} fill={pointFill} />
    );
  return (
    <g className={rat.node()} role={BUTTON_ROLE} tabIndex={IN_TAB_ORDER} aria-label={label} onClick={clickPoint} onKeyDown={pressPoint}>
      <circle cx={x} cy={y} {...RAT_LATTICE_SVG.hitArea} />
      <circle {...RAT_LATTICE_SVG.pointRing} cx={x} cy={y} stroke={pointStroke} />
      {pointMark}
    </g>
  );
}
