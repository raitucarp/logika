"use client";

import React from "react";
import { match } from "ts-pattern";
import { grow } from "./prop-scene-kit-parts";
import { fill } from "../labs/inverse-math-text";
import { encodeSteps } from "../labs/pairing-math";
import { CabinetSvg } from "./pairing-scene-cabinet";
import { HUE, PAIRING_VIEW, centreOf, exampleOf, type DrawerCell } from "./pairing-scene-kit-parts";
import { FULL_SIZE, type ActionProps } from "./stage-kit";

interface IsTargetDrawerInput {
  first: number;
  second: number;
}

const GRID = { x: 110, y: 44, cell: 52 };

const FORMULA_SCENE = {
  drop: { stroke: HUE.teal, strokeWidth: "4", strokeLinecap: "round" },
  titleText: { x: 470, y: 64, fill: HUE.gold, fontSize: "21", fontWeight: "bold" },
  aisleText: { x: 470, y: 116, fill: HUE.ink, fontSize: "20" },
  headText: { x: 470, y: 166, fill: HUE.gold, fontSize: "20", fontWeight: "bold" },
  shiftText: { x: 470, y: 216, fill: HUE.teal, fontSize: "20", fontWeight: "bold" },
  formulaText: { x: 470, y: 276, fill: HUE.ink, fontSize: "22", fontWeight: "bold" },
} as const;

const whenOnLitAisle = () => ({ label: null, tone: "aisle" as const });
const otherwiseIdleDrawer = () => ({ label: null, tone: "idle" as const });

/** Babak 2: no counting. The aisle n + m lights up, its head ⟨0, n + m⟩ holds a triangular number, and n steps down give the code. */
export function FormulaScene({ frame, labels }: ActionProps) {
  const { size, target } = exampleOf(labels);
  const { aisle: otherAisle, triangleNumber: head, code } = encodeSteps(target);
  const aisle = grow(frame, 10, 22);
  const top = grow(frame, 34, 46);
  const down = grow(frame, 58, 72);
  const from = centreOf(GRID.x, GRID.y, GRID.cell, { first: 0, second: otherAisle });
  const to = centreOf(GRID.x, GRID.y, GRID.cell, target);
  const slots = { n: target.first, m: target.second, s: otherAisle, s1: otherAisle + 1, t: head, code };

  const cellOf = (drawer: IsTargetDrawerInput): DrawerCell => {
    const isTargetDrawer = ({ first, second }: IsTargetDrawerInput) =>
      first === target.first && second === target.second && down > 0.5;
    const whenTargetDrawer = () => ({ label: String(code), tone: "teal" as const });
    const isAisleHead = ({ first, second }: IsTargetDrawerInput) => first === 0 && second === otherAisle && top > 0.5;
    const whenAisleHead = () => ({ label: String(head), tone: "gold" as const });
    const isOnLitAisle = ({ first, second }: IsTargetDrawerInput) => first + second === otherAisle && aisle > 0.5;
    return match(drawer)
      .when(isTargetDrawer, whenTargetDrawer)
      .when(isAisleHead, whenAisleHead)
      .when(isOnLitAisle, whenOnLitAisle)
      .otherwise(otherwiseIdleDrawer);
  };

  const dropOpacity = down > 0 ? 0.9 : 0;
  const formulaTextOpacity = grow(frame, 82, 94);
  return (
    <svg viewBox={PAIRING_VIEW} style={FULL_SIZE}>
      <CabinetSvg
        {...GRID}
        size={size}
        cellOf={cellOf}
        rowsCaption={labels.rowsCaption}
        columnsCaption={labels.colsCaption}
      />
      <line
        x1={from.centerX}
        y1={from.centerY}
        x2={from.centerX + (to.centerX - from.centerX) * down}
        y2={from.centerY + (to.centerY - from.centerY) * down}
        {...FORMULA_SCENE.drop}
        opacity={dropOpacity}
      />
      <text {...FORMULA_SCENE.titleText}>{labels.formulaTitle}</text>
      <text {...FORMULA_SCENE.aisleText} opacity={aisle}>
        {fill(labels.aisleLine ?? "", slots)}
      </text>
      <text {...FORMULA_SCENE.headText} opacity={top}>
        {fill(labels.headLine ?? "", slots)}
      </text>
      <text {...FORMULA_SCENE.shiftText} opacity={down}>
        {fill(labels.shiftLine ?? "", slots)}
      </text>
      <text {...FORMULA_SCENE.formulaText} opacity={formulaTextOpacity}>
        {fill(labels.formulaLine ?? "", slots)}
      </text>
    </svg>
  );
}
