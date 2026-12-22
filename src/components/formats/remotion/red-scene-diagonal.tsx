"use client";

import type { RedSetRule } from "@/data/schema/reduction-lab";
import React from "react";
import { map, range } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { fill } from "../labs/inverse-math-text";
import { diagonalBits, patternOf } from "../labs/red-math";
import { BitSvg, HUE, RED_VIEW, exampleOf, zName } from "./red-scene-kit";
import { FULL_SIZE, type ActionProps, type StageLabels } from "./stage-kit";
import type { Bit } from "../labs/red-math";
import * as Drawing from "@/components/ui/Drawing";

const X0 = 300;
const Y0 = 34;
const STEP = 44;
const ROW = 32;
const ROW_FRAMES = 8;

const DIAGONAL_SCENE = {
  columnNumber: { y: Y0 - 8, textAnchor: "middle", fill: HUE.muted, fontSize: "13", fontWeight: "bold" },
  patternBit: { width: 36 },
  rowText: { x: X0 - 14, textAnchor: "end", fill: HUE.ink, fontSize: "16", fontWeight: "bold" },
  ringCircle: { r: 19, fill: "none", stroke: HUE.teal, strokeWidth: "2.5" },
  moreText: { fill: HUE.muted, fontSize: "16" },
  diagonalBit: { tone: "warn" },
  diagonalText: { x: X0 - 14, textAnchor: "end", fill: HUE.warn, fontSize: "16", fontWeight: "bold" },
  ringText: { y: 70, fill: HUE.teal, fontSize: "16", fontWeight: "bold" },
  flipText: { y: 100, fill: HUE.ink, fontSize: "16" },
  missingText: { y: 130, fill: HUE.warn, fontSize: "16", fontWeight: "bold" },
  reduceText: { x: 440, y: 318, textAnchor: "middle", fill: HUE.gold, fontSize: "17", fontWeight: "bold" },
} as const;

interface PatternRowsProps {
  readonly frame: number;
  readonly yOf: (row: number) => number;
  readonly count: number;
  readonly names: string[];
  readonly ring: number;
  readonly list: RedSetRule[];
  readonly labels: StageLabels;
}

/** The listed sets as volleys, with the diagonal ringed. */
function PatternRows({ frame, yOf, count, names, ring, list, labels }: PatternRowsProps) {
  const createRow = (rule: RedSetRule) => patternOf(rule, count);
  const rows = map(list, createRow);
  const renderPatternRow = (bits: Bit[], index: number) => {
    const at = 4 + index * ROW_FRAMES;
    const renderPatternBit = (bit: Bit, otherIndex: number) => (
      <BitSvg key={otherIndex} x={X0 + otherIndex * STEP} y={yOf(index)} bit={bit} {...DIAGONAL_SCENE.patternBit} />
    );
    const patternBits = map(bits, renderPatternBit);
    const patternRowOpacity = grow(frame, at, at + 4);
    const rowTextY = yOf(index) + 18;
    const ringCircle = { cx: X0 + index * STEP + 18, cy: yOf(index) + 13 };
    const moreText = { x: X0 + count * STEP + 2, y: yOf(index) + 18 };
    return (
      <g key={index} opacity={patternRowOpacity}>
        <text {...DIAGONAL_SCENE.rowText} y={rowTextY}>
          {fill(labels.rowLabel ?? "", { z: zName(index + 1), name: names[index] ?? "" })}
        </text>
        {patternBits}
        <circle {...ringCircle} {...DIAGONAL_SCENE.ringCircle} opacity={ring} />
        <text {...moreText} {...DIAGONAL_SCENE.moreText}>
          …
        </text>
      </g>
    );
  };
  const patternRows = map(rows, renderPatternRow);
  return <>{patternRows}</>;
}

const renderColumnNumber = (index: number) => {
  const columnNumberKey = `h${index}`;
  const columnNumberX = X0 + index * STEP + 18;
  return (
    <text key={columnNumberKey} x={columnNumberX} {...DIAGONAL_SCENE.columnNumber}>
      {index + 1}
    </text>
  );
};

/**
 * Babak 3: Iman's list Z₁, Z₂, … is fired row by row as f(Z₁), f(Z₂), …; the diagonal is read and
 * flipped, and that pattern differs from row k at place k. A list of all sets would be a list of all patterns.
 */
export function DiagonalScene({ frame, labels }: ActionProps) {
  const { list, names } = exampleOf(labels);
  const count = list.length;

  const diagonal = diagonalBits(list);
  const ring = grow(frame, 4 + count * ROW_FRAMES, 10 + count * ROW_FRAMES);
  const flipAt = 14 + count * ROW_FRAMES;
  const yOf = (row: number) => Y0 + row * ROW;
  const diagonalY = yOf(count) + 14;

  const columnNumbers = map(range(count), renderColumnNumber);
  const renderDiagonalCell = (bit: Bit, index: number) => {
    const diagonalBitOpacity = grow(frame, flipAt + index * 2, flipAt + index * 2 + 4);
    return (
      <BitSvg
        key={index}
        x={X0 + index * STEP}
        y={diagonalY}
        bit={bit}
        {...DIAGONAL_SCENE.diagonalBit}
        opacity={diagonalBitOpacity}
      />
    );
  };

  const diagonalCells = map(diagonal, renderDiagonalCell);
  const diagonalRowOpacity = grow(frame, flipAt, flipAt + 6);
  const diagonalTextY = diagonalY + 18;
  const ringTextX = X0 + count * STEP + 34;
  const flipText = { x: X0 + count * STEP + 34, opacity: grow(frame, flipAt, flipAt + 6) };
  const missingText = { x: X0 + count * STEP + 34, opacity: grow(frame, flipAt + 14, flipAt + 20) };
  const reduceTextOpacity = grow(frame, 96, 104);
  return (
    <Drawing.Canvas viewBox={RED_VIEW} style={FULL_SIZE}>
      {columnNumbers}
      <PatternRows frame={frame} yOf={yOf} count={count} names={names} ring={ring} list={list} labels={labels} />
      <Drawing.Group opacity={diagonalRowOpacity}>
        <Drawing.Text {...DIAGONAL_SCENE.diagonalText} y={diagonalTextY}>
          {labels.diagLabel}
        </Drawing.Text>
        {diagonalCells}
      </Drawing.Group>
      <Drawing.Text x={ringTextX} {...DIAGONAL_SCENE.ringText} opacity={ring}>
        {labels.diagTitle}
      </Drawing.Text>
      <Drawing.Text {...flipText} {...DIAGONAL_SCENE.flipText}>
        {labels.flipLine}
      </Drawing.Text>
      <Drawing.Text {...missingText} {...DIAGONAL_SCENE.missingText}>
        {labels.notInList}
      </Drawing.Text>
      <Drawing.Text {...DIAGONAL_SCENE.reduceText} opacity={reduceTextOpacity}>
        {labels.reduceLine}
      </Drawing.Text>
    </Drawing.Canvas>
  );
}
