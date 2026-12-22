"use client";

import React from "react";
import { filter, findLastIndex, floor, map, range, round } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { rulerSlots } from "@/components/formats/labs/real-line-math";
import { CarvedSquare, HUE, REAL_LINE_VIEW, Tag, fillLabel } from "./real-line-scene-kit";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

/** The panel (side 1 = SIDE px), the ruler below it (U px per side), and the four rulers Ambe Tandi tries. */
const SIDE = 150;
const PANEL_CORNER = { x: 70, y: 36 };
const PIXELS_PER_SIDE = 300;
const RULER = { x0: 60, y: 272, reach: 1.6 };
const DENOMS = [2, 5, 12, 29];
const phaseAt = (index: number) => 36 + index * 17;
const radiusX = (number: number) => round(RULER.x0 + number * PIXELS_PER_SIDE, 2);

const RULER_SCENE = {
  tickLine: { y1: RULER.y - 10 },
  lowerText: { y: RULER.y - 40, color: HUE.gold, size: 16, anchor: "end" },
  upperText: { y: RULER.y - 40, color: HUE.gold, size: 16, anchor: "start" },
  betweenText: { x: 590, size: 17, anchor: "start" },
  squaresText: { x: 590, color: HUE.teal, size: 15, anchor: "start" },
  diagonal: {
    x1: PANEL_CORNER.x,
    y1: PANEL_CORNER.y + SIDE,
    stroke: HUE.bamboo,
    strokeWidth: 7,
    strokeLinecap: "round",
  },
  sideText: { x: PANEL_CORNER.x + SIDE / 2, y: PANEL_CORNER.y + SIDE + 16, size: 16 },
  diagonalText: { x: PANEL_CORNER.x + SIDE + 16, y: PANEL_CORNER.y + 20, color: HUE.bamboo, size: 16, anchor: "start" },
  rulerBody: {
    x: RULER.x0 - 8,
    y: RULER.y - 10,
    width: RULER.reach * PIXELS_PER_SIDE + 16,
    height: 20,
    rx: 6,
    fill: HUE.bamboo,
    fillOpacity: 0.3,
    stroke: HUE.bamboo,
    strokeWidth: 1.5,
  },
  rulerText: { x: RULER.x0, y: RULER.y + 34, color: HUE.muted, size: 15, anchor: "start" },
  laidDiagonal: {
    x1: RULER.x0,
    y1: RULER.y - 16,
    y2: RULER.y - 16,
    stroke: HUE.red,
    strokeWidth: 6,
    strokeLinecap: "round",
  },
  missText: { x: 590, y: 262, color: HUE.gold, size: 16, anchor: "start" },
} as const;

/**
 * Babak 1: the diagonal of a square panel of side 1 is laid on Ambe Tandi's bamboo ruler, marked in halves, fifths,
 * twelfths and twenty-ninths. Every time it ends between two marks a/d and (a + 1)/d: a² < 2d² < (a + 1)².
 */
export function RulerScene({ frame, labels }: ActionProps) {
  const otherDiagonal = grow(frame, 6, 24);
  const laid = grow(frame, 22, 34);
  const hasPhaseStarted = (_: number, index: number) => frame >= phaseAt(index);
  const phase = findLastIndex(DENOMS, hasPhaseStarted);
  const denominator = phase >= 0 ? DENOMS[phase] : 1;
  const currentSlots = rulerSlots(denominator);
  const end = radiusX(Math.SQRT2);
  const renderRulerTick = (index: number) => {
    const isHot = phase >= 0 && (index === currentSlots.a || index === currentSlots.b);
    const isLong = index % denominator === 0;
    const tickEnd = RULER.y + (isLong ? 12 : 4);
    const tickStroke = isHot ? HUE.gold : HUE.ink;
    const plainWidth = isLong ? 2 : 1.2;
    const tickWidth = isHot ? 3 : plainWidth;
    const tickLineKey = `${denominator}-${index}`;
    return (
      <Drawing.Line
        key={tickLineKey}
        x1={radiusX(index / denominator)}
        {...RULER_SCENE.tickLine}
        x2={radiusX(index / denominator)}
        y2={tickEnd}
        stroke={tickStroke}
        strokeWidth={tickWidth}
      />
    );
  };

  const rulerTicks = map(range(0, floor(RULER.reach * denominator) + 1), renderRulerTick);
  const lowerText = { x: radiusX(currentSlots.a / denominator) - 6, text: `${currentSlots.a}/${denominator}` };
  const lowerTag = phase >= 0 ? <Tag {...lowerText} {...RULER_SCENE.lowerText} /> : null;
  const upperText = { x: radiusX(currentSlots.b / denominator) + 6, text: `${currentSlots.b}/${denominator}` };
  const upperTag = phase >= 0 ? <Tag {...upperText} {...RULER_SCENE.upperText} /> : null;
  const isIndexBelowPhase = (_: number, index: number) => index <= phase;
  const renderDenominatorRow = (rowDenominator: number, index: number) => {
    const rowSlots = rulerSlots(rowDenominator);
    const y = 52 + index * 52;
    const on = grow(frame, phaseAt(index), phaseAt(index) + 6);
    const rowGroupOpacity = round(on, 2);
    const squaresTextY = y + 22;
    return (
      <Drawing.Group key={rowDenominator} opacity={rowGroupOpacity}>
        <Tag {...RULER_SCENE.betweenText} y={y} text={fillLabel(labels.betweenLine, rowSlots)} />
        <Tag {...RULER_SCENE.squaresText} y={squaresTextY} text={fillLabel(labels.squaresLine, rowSlots)} />
      </Drawing.Group>
    );
  };
  const denominatorRows = map(filter(DENOMS, isIndexBelowPhase), renderDenominatorRow);
  const diagonal = {
    x2: round(PANEL_CORNER.x + SIDE * otherDiagonal, 2),
    y2: round(PANEL_CORNER.y + SIDE - SIDE * otherDiagonal, 2),
  };
  const sideTextText = labels.panelSide ?? "";
  const diagonalTextText = labels.diagonalTag ?? "";
  const rulerTextText = labels.rulerTitle ?? "";
  const laidDiagonalX2 = round(RULER.x0 + (end - RULER.x0) * laid, 2);
  const closingGroupOpacity = round(grow(frame, 100, 106), 2);
  const missTextText = labels.missLine ?? "";
  return (
    <Drawing.Canvas viewBox={REAL_LINE_VIEW} style={FULL_SIZE}>
      <CarvedSquare x={PANEL_CORNER.x} y={PANEL_CORNER.y} width={SIDE} ground={HUE.red} accent={HUE.yellow} />
      <Drawing.Line {...RULER_SCENE.diagonal} {...diagonal} />
      <Tag {...RULER_SCENE.sideText} text={sideTextText} />
      <Tag {...RULER_SCENE.diagonalText} text={diagonalTextText} />

      <Drawing.Rectangle {...RULER_SCENE.rulerBody} />
      <Tag {...RULER_SCENE.rulerText} text={rulerTextText} />
      {rulerTicks}
      <Drawing.Line {...RULER_SCENE.laidDiagonal} x2={laidDiagonalX2} />
      {lowerTag}
      {upperTag}

      {denominatorRows}
      <Drawing.Group opacity={closingGroupOpacity}>
        <Tag {...RULER_SCENE.missText} text={missTextText} />
      </Drawing.Group>
    </Drawing.Canvas>
  );
}
