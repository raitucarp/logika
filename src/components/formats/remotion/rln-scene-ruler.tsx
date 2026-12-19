"use client";

import React from "react";
import { filter, findLastIndex, floor, map, range, round } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { rulerSlots } from "@/components/formats/labs/rln-math";
import { CarvedSquare, HUE, RLN_VIEW, Tag, fillLabel } from "./rln-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

/** The panel (side 1 = SIDE px), the ruler below it (U px per side), and the four rulers Ambe Tandi tries. */
const SIDE = 150;
const P = { x: 70, y: 36 };
const U = 300;
const R = { x0: 60, y: 272, reach: 1.6 };
const DENOMS = [2, 5, 12, 29];
const phaseAt = (i: number) => 36 + i * 17;
const rx = (v: number) => round(R.x0 + v * U, 2);

const RULER_SCENE = {
  tickLine: { y1: R.y - 10 },
  lowerText: { y: R.y - 40, color: HUE.gold, size: 16, anchor: "end" },
  upperText: { y: R.y - 40, color: HUE.gold, size: 16, anchor: "start" },
  betweenText: { x: 590, size: 17, anchor: "start" },
  squaresText: { x: 590, color: HUE.teal, size: 15, anchor: "start" },
  diagonal: { x1: P.x, y1: P.y + SIDE, stroke: HUE.bamboo, strokeWidth: 7, strokeLinecap: "round" },
  sideText: { x: P.x + SIDE / 2, y: P.y + SIDE + 16, size: 16 },
  diagonalText: { x: P.x + SIDE + 16, y: P.y + 20, color: HUE.bamboo, size: 16, anchor: "start" },
  rulerBody: {
    x: R.x0 - 8,
    y: R.y - 10,
    width: R.reach * U + 16,
    height: 20,
    rx: 6,
    fill: HUE.bamboo,
    fillOpacity: 0.3,
    stroke: HUE.bamboo,
    strokeWidth: 1.5,
  },
  rulerText: { x: R.x0, y: R.y + 34, color: HUE.muted, size: 15, anchor: "start" },
  laidDiagonal: { x1: R.x0, y1: R.y - 16, y2: R.y - 16, stroke: HUE.red, strokeWidth: 6, strokeLinecap: "round" },
  missText: { x: 590, y: 262, color: HUE.gold, size: 16, anchor: "start" },
} as const;

/**
 * Babak 1: the diagonal of a square panel of side 1 is laid on Ambe Tandi's bamboo ruler, marked in halves, fifths,
 * twelfths and twenty-ninths. Every time it ends between two marks a/d and (a + 1)/d: a² < 2d² < (a + 1)².
 */
export function RulerScene({ frame, t }: ActProps) {
  const diag = grow(frame, 6, 24);
  const laid = grow(frame, 22, 34);
  const phase = findLastIndex(DENOMS, (_, i) => frame >= phaseAt(i));
  const d = phase >= 0 ? DENOMS[phase] : 1;
  const r = rulerSlots(d);
  const end = rx(Math.SQRT2);

  const rulerTicks = map(range(0, floor(R.reach * d) + 1), (k) => {
    const isHot = phase >= 0 && (k === r.a || k === r.b);
    const isLong = k % d === 0;
    const tickEnd = R.y + (isLong ? 12 : 4);
    const tickStroke = isHot ? HUE.gold : HUE.ink;
    const plainWidth = isLong ? 2 : 1.2;
    const tickWidth = isHot ? 3 : plainWidth;
    const tickLineKey = `${d}-${k}`;
    return (
      <line
        key={tickLineKey}
        x1={rx(k / d)}
        {...RULER_SCENE.tickLine}
        x2={rx(k / d)}
        y2={tickEnd}
        stroke={tickStroke}
        strokeWidth={tickWidth}
      />
    );
  });
  const lowerText = { x: rx(r.a / d) - 6, text: `${r.a}/${d}` };
  const lowerTag = phase >= 0 ? <Tag {...lowerText} {...RULER_SCENE.lowerText} /> : null;
  const upperText = { x: rx(r.b / d) + 6, text: `${r.b}/${d}` };
  const upperTag = phase >= 0 ? <Tag {...upperText} {...RULER_SCENE.upperText} /> : null;
  const denominatorRows = map(
    filter(DENOMS, (_, i) => i <= phase),
    (dd, i) => {
      const s = rulerSlots(dd);
      const y = 52 + i * 52;
      const on = grow(frame, phaseAt(i), phaseAt(i) + 6);
      const rowGroupOpacity = round(on, 2);
      const squaresTextY = y + 22;
      return (
        <g key={dd} opacity={rowGroupOpacity}>
          <Tag {...RULER_SCENE.betweenText} y={y} text={fillLabel(t.betweenLine, s)} />
          <Tag {...RULER_SCENE.squaresText} y={squaresTextY} text={fillLabel(t.squaresLine, s)} />
        </g>
      );
    },
  );
  const diagonal = { x2: round(P.x + SIDE * diag, 2), y2: round(P.y + SIDE - SIDE * diag, 2) };
  const sideTextText = t.panelSide ?? "";
  const diagonalTextText = t.diagonalTag ?? "";
  const rulerTextText = t.rulerTitle ?? "";
  const laidDiagonalX2 = round(R.x0 + (end - R.x0) * laid, 2);
  const closingGroupOpacity = round(grow(frame, 100, 106), 2);
  const missTextText = t.missLine ?? "";
  return (
    <svg viewBox={RLN_VIEW} style={FULL_SIZE}>
      <CarvedSquare x={P.x} y={P.y} w={SIDE} ground={HUE.red} accent={HUE.yellow} />
      <line {...RULER_SCENE.diagonal} {...diagonal} />
      <Tag {...RULER_SCENE.sideText} text={sideTextText} />
      <Tag {...RULER_SCENE.diagonalText} text={diagonalTextText} />

      <rect {...RULER_SCENE.rulerBody} />
      <Tag {...RULER_SCENE.rulerText} text={rulerTextText} />
      {rulerTicks}
      <line {...RULER_SCENE.laidDiagonal} x2={laidDiagonalX2} />
      {lowerTag}
      {upperTag}

      {denominatorRows}
      <g opacity={closingGroupOpacity}>
        <Tag {...RULER_SCENE.missText} text={missTextText} />
      </g>
    </svg>
  );
}
