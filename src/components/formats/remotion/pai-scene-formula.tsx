"use client";

import React from "react";
import { match } from "ts-pattern";
import { grow } from "./prop-scene-kit-parts";
import { fill } from "../labs/inv-math";
import { encodeSteps } from "../labs/pai-math";
import { CabinetSvg } from "./pai-scene-cabinet";
import { HUE, PAI_VIEW, centreOf, exampleOf, type DrawerCell } from "./pai-scene-kit-parts";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const GRID = { x: 110, y: 44, cell: 52 };

const FORMULA_SCENE = {
  drop: { stroke: HUE.teal, strokeWidth: "4", strokeLinecap: "round" },
  titleText: { x: 470, y: 64, fill: HUE.gold, fontSize: "21", fontWeight: "bold" },
  aisleText: { x: 470, y: 116, fill: HUE.ink, fontSize: "20" },
  headText: { x: 470, y: 166, fill: HUE.gold, fontSize: "20", fontWeight: "bold" },
  shiftText: { x: 470, y: 216, fill: HUE.teal, fontSize: "20", fontWeight: "bold" },
  formulaText: { x: 470, y: 276, fill: HUE.ink, fontSize: "22", fontWeight: "bold" },
} as const;

/** Babak 2: no counting. The aisle n + m lights up, its head ⟨0, n + m⟩ holds a triangular number, and n steps down give the code. */
export function FormulaScene({ frame, t }: ActProps) {
  const { size, target } = exampleOf(t);
  const { s, t: head, code } = encodeSteps(target);
  const aisle = grow(frame, 10, 22);
  const top = grow(frame, 34, 46);
  const down = grow(frame, 58, 72);
  const from = centreOf(GRID.x, GRID.y, GRID.cell, { n: 0, m: s });
  const to = centreOf(GRID.x, GRID.y, GRID.cell, target);
  const slots = { n: target.n, m: target.m, s, s1: s + 1, t: head, code };

  const cellOf = (p: { readonly n: number; readonly m: number }): DrawerCell =>
    match(p)
      .when(
        ({ n, m }) => n === target.n && m === target.m && down > 0.5,
        () => ({ label: String(code), tone: "teal" as const }),
      )
      .when(
        ({ n, m }) => n === 0 && m === s && top > 0.5,
        () => ({ label: String(head), tone: "gold" as const }),
      )
      .when(
        ({ n, m }) => n + m === s && aisle > 0.5,
        () => ({ label: null, tone: "aisle" as const }),
      )
      .otherwise(() => ({ label: null, tone: "idle" as const }));

  const dropOpacity = down > 0 ? 0.9 : 0;
  const formulaTextOpacity = grow(frame, 82, 94);
  return (
    <svg viewBox={PAI_VIEW} style={FULL_SIZE}>
      <CabinetSvg {...GRID} size={size} cellOf={cellOf} rowsCaption={t.rowsCaption} colsCaption={t.colsCaption} />
      <line
        x1={from.cx}
        y1={from.cy}
        x2={from.cx + (to.cx - from.cx) * down}
        y2={from.cy + (to.cy - from.cy) * down}
        {...FORMULA_SCENE.drop}
        opacity={dropOpacity}
      />
      <text {...FORMULA_SCENE.titleText}>{t.formulaTitle}</text>
      <text {...FORMULA_SCENE.aisleText} opacity={aisle}>
        {fill(t.aisleLine ?? "", slots)}
      </text>
      <text {...FORMULA_SCENE.headText} opacity={top}>
        {fill(t.headLine ?? "", slots)}
      </text>
      <text {...FORMULA_SCENE.shiftText} opacity={down}>
        {fill(t.shiftLine ?? "", slots)}
      </text>
      <text {...FORMULA_SCENE.formulaText} opacity={formulaTextOpacity}>
        {fill(t.formulaLine ?? "", slots)}
      </text>
    </svg>
  );
}
