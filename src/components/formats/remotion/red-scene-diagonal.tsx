"use client";

import type { RedSetRule } from "@/data/schema/reduction-lab";
import React from "react";
import { map, range } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { fill } from "../labs/inv-math";
import { diagonalBits, patternOf } from "../labs/red-math";
import { BitSvg, HUE, RED_VIEW, exampleOf, zName } from "./red-scene-kit";
import { FULL_SIZE, type ActProps, type StageLabels } from "./stage-kit";

const X0 = 300;
const Y0 = 34;
const STEP = 44;
const ROW = 32;
const ROW_FRAMES = 8;

const DIAGONAL_SCENE = {
  columnNumber: { y: Y0 - 8, textAnchor: "middle", fill: HUE.muted, fontSize: "13", fontWeight: "bold" },
  patternBit: { w: 36 },
  rowText: { x: X0 - 14, textAnchor: "end", fill: HUE.ink, fontSize: "16", fontWeight: "bold" },
  ringCircle: { r: 19, fill: "none", stroke: HUE.teal, strokeWidth: "2.5" },
  moreText: { fill: HUE.muted, fontSize: "16" },
  diagonalBit: { tone: "warn" },
  diagText: { x: X0 - 14, textAnchor: "end", fill: HUE.warn, fontSize: "16", fontWeight: "bold" },
  ringText: { y: 70, fill: HUE.teal, fontSize: "16", fontWeight: "bold" },
  flipText: { y: 100, fill: HUE.ink, fontSize: "16" },
  missingText: { y: 130, fill: HUE.warn, fontSize: "16", fontWeight: "bold" },
  reduceText: { x: 440, y: 318, textAnchor: "middle", fill: HUE.gold, fontSize: "17", fontWeight: "bold" },
} as const;

interface PatternRowsProps {
  readonly frame: number;
  readonly yOf: (r: number) => number;
  readonly count: number;
  readonly names: string[];
  readonly ring: number;
  readonly list: RedSetRule[];
  readonly t: StageLabels;
}

/** The listed sets as volleys, with the diagonal ringed. */
function PatternRows({ frame, yOf, count, names, ring, list, t }: PatternRowsProps) {
  const rows = map(list, (r) => patternOf(r, count));
  const patternRows = map(rows, (bits, r) => {
    const at = 4 + r * ROW_FRAMES;
    const patternBits = map(bits, (b, c) => <BitSvg key={c} x={X0 + c * STEP} y={yOf(r)} bit={b} {...DIAGONAL_SCENE.patternBit} />);
    const patternRowOpacity = grow(frame, at, at + 4);
    const rowTextY = yOf(r) + 18;
    const ringCircle = { cx: X0 + r * STEP + 18, cy: yOf(r) + 13 };
    const moreText = { x: X0 + count * STEP + 2, y: yOf(r) + 18 };
    return (
      <g key={r} opacity={patternRowOpacity}>
        <text {...DIAGONAL_SCENE.rowText} y={rowTextY}>
          {fill(t.rowLabel ?? "", { z: zName(r + 1), name: names[r] ?? "" })}
        </text>
        {patternBits}
        <circle {...ringCircle} {...DIAGONAL_SCENE.ringCircle} opacity={ring} />
        <text {...moreText} {...DIAGONAL_SCENE.moreText}>
          …
        </text>
      </g>
    );
  });
  return <>{patternRows}</>;
}

/**
 * Babak 3: Iman's list Z₁, Z₂, … is fired row by row as f(Z₁), f(Z₂), …; the diagonal is read and
 * flipped, and that pattern differs from row k at place k. A list of all sets would be a list of all patterns.
 */
export function DiagonalScene({ frame, t }: ActProps) {
  const { list, names } = exampleOf(t);
  const count = list.length;

  const diag = diagonalBits(list);
  const ring = grow(frame, 4 + count * ROW_FRAMES, 10 + count * ROW_FRAMES);
  const flipAt = 14 + count * ROW_FRAMES;
  const yOf = (r: number) => Y0 + r * ROW;
  const diagY = yOf(count) + 14;

  const columnNumbers = map(range(count), (c) => {
    const columnNumberKey = `h${c}`;
    const columnNumberX = X0 + c * STEP + 18;
    return (
      <text key={columnNumberKey} x={columnNumberX} {...DIAGONAL_SCENE.columnNumber}>
        {c + 1}
      </text>
    );
  });

  const diagonalCells = map(diag, (b, c) => {
    const diagonalBitOpacity = grow(frame, flipAt + c * 2, flipAt + c * 2 + 4);
    return <BitSvg key={c} x={X0 + c * STEP} y={diagY} bit={b} {...DIAGONAL_SCENE.diagonalBit} opacity={diagonalBitOpacity} />;
  });
  const diagonalRowOpacity = grow(frame, flipAt, flipAt + 6);
  const diagTextY = diagY + 18;
  const ringTextX = X0 + count * STEP + 34;
  const flipText = { x: X0 + count * STEP + 34, opacity: grow(frame, flipAt, flipAt + 6) };
  const missingText = { x: X0 + count * STEP + 34, opacity: grow(frame, flipAt + 14, flipAt + 20) };
  const reduceTextOpacity = grow(frame, 96, 104);
  return (
    <svg viewBox={RED_VIEW} style={FULL_SIZE}>
      {columnNumbers}
      <PatternRows frame={frame} yOf={yOf} count={count} names={names} ring={ring} list={list} t={t} />
      <g opacity={diagonalRowOpacity}>
        <text {...DIAGONAL_SCENE.diagText} y={diagTextY}>
          {t.diagLabel}
        </text>
        {diagonalCells}
      </g>
      <text x={ringTextX} {...DIAGONAL_SCENE.ringText} opacity={ring}>
        {t.diagTitle}
      </text>
      <text {...flipText} {...DIAGONAL_SCENE.flipText}>
        {t.flipLine}
      </text>
      <text {...missingText} {...DIAGONAL_SCENE.missingText}>
        {t.notInList}
      </text>
      <text {...DIAGONAL_SCENE.reduceText} opacity={reduceTextOpacity}>
        {t.reduceLine}
      </text>
    </svg>
  );
}
