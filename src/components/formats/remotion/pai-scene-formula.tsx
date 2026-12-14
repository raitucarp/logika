"use client";

import React from "react";
import { match } from "ts-pattern";
import { grow } from "./prop-scene-kit";
import { fill } from "../labs/inv-math";
import { encodeSteps } from "../labs/pai-math";
import { CabinetSvg, HUE, PAI_VIEW, centreOf, exampleOf, type DrawerCell, type PaiSceneProps } from "./pai-scene-kit";

const GRID = { x: 110, y: 44, cell: 52 };

/** Babak 2: no counting. The aisle n + m lights up, its head ⟨0, n + m⟩ holds a triangular number, and n steps down give the code. */
export function FormulaScene({ frame, t }: PaiSceneProps) {
  const { size, target } = exampleOf(t);
  const { s, t: head, code } = encodeSteps(target);
  const aisle = grow(frame, 10, 22);
  const top = grow(frame, 34, 46);
  const down = grow(frame, 58, 72);
  const from = centreOf(GRID.x, GRID.y, GRID.cell, { n: 0, m: s });
  const to = centreOf(GRID.x, GRID.y, GRID.cell, target);
  const slots = { n: target.n, m: target.m, s, s1: s + 1, t: head, code };

  const cellOf = (p: { n: number; m: number }): DrawerCell =>
    match(p)
      .when((q) => q.n === target.n && q.m === target.m && down > 0.5, () => ({ label: String(code), tone: "teal" as const }))
      .when((q) => q.n === 0 && q.m === s && top > 0.5, () => ({ label: String(head), tone: "gold" as const }))
      .when((q) => q.n + q.m === s && aisle > 0.5, () => ({ label: null, tone: "aisle" as const }))
      .otherwise(() => ({ label: null, tone: "idle" as const }));

  return (
    <svg viewBox={PAI_VIEW} style={{ width: "100%", height: "100%" }}>
      <CabinetSvg {...GRID} size={size} cellOf={cellOf} rowsCaption={t.rowsCaption} colsCaption={t.colsCaption} />
      <line
        x1={from.cx}
        y1={from.cy}
        x2={from.cx + (to.cx - from.cx) * down}
        y2={from.cy + (to.cy - from.cy) * down}
        stroke={HUE.teal}
        strokeWidth="4"
        strokeLinecap="round"
        opacity={down > 0 ? 0.9 : 0}
      />
      <text x={470} y={64} fill={HUE.gold} fontSize="21" fontWeight="bold">{t.formulaTitle}</text>
      <text x={470} y={116} fill={HUE.ink} fontSize="20" opacity={aisle}>{fill(t.aisleLine ?? "", slots)}</text>
      <text x={470} y={166} fill={HUE.gold} fontSize="20" fontWeight="bold" opacity={top}>{fill(t.headLine ?? "", slots)}</text>
      <text x={470} y={216} fill={HUE.teal} fontSize="20" fontWeight="bold" opacity={down}>{fill(t.shiftLine ?? "", slots)}</text>
      <text x={470} y={276} fill={HUE.ink} fontSize="22" fontWeight="bold" opacity={grow(frame, 82, 94)}>{fill(t.formulaLine ?? "", slots)}</text>
    </svg>
  );
}
