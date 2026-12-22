"use client";

import React from "react";
import { filter, map, range } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { FieldSvg } from "./zig-field";
import { type PanLook } from "./zig-field-pan";
import { HUE, TrailSvg, ZIG_VIEW } from "./zig-scene-kit";
import { panText, walkOf, zigCode, zigPan } from "@/components/formats/labs/zig-math";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import type { Pan } from "@/components/formats/labs/zig-math";
import * as Drawing from "@/components/ui/Drawing";

const X = 140;
const Y = 74;
const CELL = 58;
const ROWS = 4;
const COLUMNS = 5;
const NUMBERS_FROM = 40;
const STEP = 1.6;

const isRowBelowRowsAndColumnBelowColumns = ({ row, column }: Pan) => row < ROWS && column < COLUMNS;
/** The big field's pans in zig-zag order, those inside the part shown. */
const WALK = filter(walkOf("zigzag", 36), isRowBelowRowsAndColumnBelowColumns);

const TRIPLES_SCENE = {
  tripleText: { x: 500 },
  field: { x: X, y: Y, cell: CELL, rows: ROWS, columns: COLUMNS, fontSize: 13 },
  closingText: { x: 500, y: 270, fill: HUE.teal, fontSize: "19", fontWeight: "bold" },
} as const;

const createRowLabel = (row: number) => panText(zigPan(row));

/** Babak 3: rows named by the pairs in zig-zag order, columns by k; the triples sit in the pans, then a second zig-zag numbers them. */
export function TriplesScene({ frame, labels }: ActionProps) {
  const lit = (code: number) => grow(frame, NUMBERS_FROM + code * STEP, NUMBERS_FROM + code * STEP + 4);
  const walkProgress = Math.max(0, (frame - NUMBERS_FROM) / STEP);
  const isZigCodeBelowWalkProgress = (pan: Pan) => zigCode(pan) <= walkProgress;
  const reached = filter(WALK, isZigCodeBelowWalkProgress).length;
  const lines = [labels.n3Line, labels.rowsLine, labels.colsLine];

  const rowLabels = map(range(ROWS), createRowLabel);
  const renderTripleLine = (line: string, index: number) => {
    const lineFill = index === 0 ? HUE.gold : HUE.ink;
    const lineSize = index === 0 ? 21 : 17;
    const lineWeight = index === 0 ? "bold" : "normal";
    const tripleText = { y: 110 + index * 40, opacity: grow(frame, 4 + index * 10, 14 + index * 10) };
    return (
      <Drawing.Text
        key={index}
        {...TRIPLES_SCENE.tripleText}
        {...tripleText}
        fill={lineFill}
        fontSize={lineSize}
        fontWeight={lineWeight}
      >
        {line}
      </Drawing.Text>
    );
  };
  const tripleLines = map(lines, renderTripleLine);
  const trailLegs = Math.max(0, reached - 1);
  const closingTextOpacity = grow(frame, 92, 102);
  const panLook = (row: number, column: number): PanLook => {
    const code = zigCode({ row, column });
    const salt = lit(code);
    const pair = zigPan(row);
    return salt > 0.5
      ? { salt, text: String(code), textOpacity: 1 }
      : { salt, text: `⟨${pair.row},${pair.column},${column}⟩`, textOpacity: grow(frame, 6 + row * 5, 14 + row * 5) };
  };
  return (
    <Drawing.Canvas viewBox={ZIG_VIEW} style={FULL_SIZE}>
      <FieldSvg {...TRIPLES_SCENE.field} title={labels.triplesTitle} rowLabels={rowLabels} look={panLook} />
      <TrailSvg x={X} y={Y} cell={CELL} points={WALK} drawnLegs={trailLegs} />
      {tripleLines}
      <Drawing.Text {...TRIPLES_SCENE.closingText} opacity={closingTextOpacity}>
        {labels.nnLine}
      </Drawing.Text>
    </Drawing.Canvas>
  );
}
