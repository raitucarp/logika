"use client";

import React from "react";
import { filter, map, range } from "lodash-es";
import { grow } from "./prop-scene-kit";
import { FieldSvg, HUE, TrailSvg, ZIG_VIEW, type ZigSceneProps } from "./zig-scene-kit";
import { panText, walkOf, zigCode, zigPan } from "@/components/formats/labs/zig-math";

const X = 140;
const Y = 74;
const CELL = 58;
const ROWS = 4;
const COLS = 5;
const NUMBERS_FROM = 40;
const STEP = 1.6;
/** The big field's pans in zig-zag order, those inside the part shown. */
const WALK = filter(walkOf("zigzag", 36), (q) => q.n < ROWS && q.m < COLS);

/** Babak 3: rows named by the pairs in zig-zag order, columns by k; the triples sit in the pans, then a second zig-zag numbers them. */
export function TriplesScene({ frame, t }: ZigSceneProps) {
  const lit = (code: number) => grow(frame, NUMBERS_FROM + code * STEP, NUMBERS_FROM + code * STEP + 4);
  const p = Math.max(0, (frame - NUMBERS_FROM) / STEP);
  const reached = filter(WALK, (q) => zigCode(q) <= p).length;
  const lines = [t.n3Line, t.rowsLine, t.colsLine];

  return (
    <svg viewBox={ZIG_VIEW} style={{ width: "100%", height: "100%" }}>
      <FieldSvg
        x={X}
        y={Y}
        cell={CELL}
        rows={ROWS}
        columns={COLS}
        fontSize={13}
        title={t.triplesTitle}
        rowLabels={map(range(ROWS), (r) => panText(zigPan(r)))}
        look={(row, k) => {
          const code = zigCode({ n: row, m: k });
          const s = lit(code);
          const pair = zigPan(row);
          return s > 0.5
            ? { salt: s, text: String(code), textOpacity: 1 }
            : { salt: s, text: `⟨${pair.n},${pair.m},${k}⟩`, textOpacity: grow(frame, 6 + row * 5, 14 + row * 5) };
        }}
      />
      <TrailSvg x={X} y={Y} cell={CELL} points={WALK} p={Math.max(0, reached - 1)} />
      {map(lines, (line, i) => (
        <text key={i} x={500} y={110 + i * 40} fill={i === 0 ? HUE.gold : HUE.ink} fontSize={i === 0 ? 21 : 17} fontWeight={i === 0 ? "bold" : "normal"} opacity={grow(frame, 4 + i * 10, 14 + i * 10)}>
          {line}
        </text>
      ))}
      <text x={500} y={270} fill={HUE.teal} fontSize="19" fontWeight="bold" opacity={grow(frame, 92, 102)}>{t.nnLine}</text>
    </svg>
  );
}
