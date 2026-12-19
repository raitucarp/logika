"use client";

import React from "react";
import { filter, map, range } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { FieldSvg, type PanLook } from "./zig-field";
import { HUE, TrailSvg, ZIG_VIEW } from "./zig-scene-kit";
import { panText, walkOf, zigCode, zigPan } from "@/components/formats/labs/zig-math";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const X = 140;
const Y = 74;
const CELL = 58;
const ROWS = 4;
const COLS = 5;
const NUMBERS_FROM = 40;
const STEP = 1.6;
/** The big field's pans in zig-zag order, those inside the part shown. */
const WALK = filter(walkOf("zigzag", 36), ({ n, m }) => n < ROWS && m < COLS);

const TRIPLES_SCENE = {
  tripleText: { x: 500 },
  field: { x: X, y: Y, cell: CELL, rows: ROWS, columns: COLS, fontSize: 13 },
  closingText: { x: 500, y: 270, fill: HUE.teal, fontSize: "19", fontWeight: "bold" },
} as const;

/** Babak 3: rows named by the pairs in zig-zag order, columns by k; the triples sit in the pans, then a second zig-zag numbers them. */
export function TriplesScene({ frame, t }: ActProps) {
  const lit = (code: number) => grow(frame, NUMBERS_FROM + code * STEP, NUMBERS_FROM + code * STEP + 4);
  const p = Math.max(0, (frame - NUMBERS_FROM) / STEP);
  const reached = filter(WALK, (q) => zigCode(q) <= p).length;
  const lines = [t.n3Line, t.rowsLine, t.colsLine];

  const rowLabels = map(range(ROWS), (r) => panText(zigPan(r)));
  const tripleLines = map(lines, (line, i) => {
    const lineFill = i === 0 ? HUE.gold : HUE.ink;
    const lineSize = i === 0 ? 21 : 17;
    const lineWeight = i === 0 ? "bold" : "normal";
    const tripleText = { y: 110 + i * 40, opacity: grow(frame, 4 + i * 10, 14 + i * 10) };
    return (
      <text key={i} {...TRIPLES_SCENE.tripleText} {...tripleText} fill={lineFill} fontSize={lineSize} fontWeight={lineWeight}>
        {line}
      </text>
    );
  });
  const trailP = Math.max(0, reached - 1);
  const closingTextOpacity = grow(frame, 92, 102);
  const panLook = (row: number, k: number): PanLook => {
    const code = zigCode({ n: row, m: k });
    const s = lit(code);
    const pair = zigPan(row);
    return s > 0.5
      ? { salt: s, text: String(code), textOpacity: 1 }
      : { salt: s, text: `⟨${pair.n},${pair.m},${k}⟩`, textOpacity: grow(frame, 6 + row * 5, 14 + row * 5) };
  };
  return (
    <svg viewBox={ZIG_VIEW} style={FULL_SIZE}>
      <FieldSvg {...TRIPLES_SCENE.field} title={t.triplesTitle} rowLabels={rowLabels} look={panLook} />
      <TrailSvg x={X} y={Y} cell={CELL} points={WALK} p={trailP} />
      {tripleLines}
      <text {...TRIPLES_SCENE.closingText} opacity={closingTextOpacity}>
        {t.nnLine}
      </text>
    </svg>
  );
}
