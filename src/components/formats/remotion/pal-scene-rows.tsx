"use client";

import React from "react";
import { flatMap, map, range, split, toNumber, trim } from "lodash-es";
import { grow } from "./prop-scene-kit";
import { fill } from "../labs/inv-math";
import { codeOf, seatOf } from "../labs/pal-math";
import { HUE, MarkSvg, PAL_VIEW } from "./pal-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const GRID = { x: 120, y: 84, w: 52, h: 34 };
const ROWS = 5;
const COLS = 6;

const pairOf = (raw: string | undefined, fallback: string) => {
  const [n, m] = map(split(raw ?? fallback, ","), (s) => toNumber(trim(s)));
  return { n, m };
};

/** Babak 2: row n of the array holds 2ⁿ times the odd numbers; so the seat is 2ⁿ(2m + 1), and minus one starts at 0. */
export function RowsScene({ frame, t }: ActProps) {
  const odds = grow(frame, 44, 54);
  const examples = [pairOf(t.exampleA, "1,2"), pairOf(t.exampleB, "2,6")];

  const columnHeads = map(range(COLS), (m) => (
    <g key={`h${m}`}>
      <text x={GRID.x + m * GRID.w + GRID.w / 2} y={GRID.y - 34} textAnchor="middle" fill={HUE.ink} fontSize="15" fontWeight="bold">{m}</text>
      <text x={GRID.x + m * GRID.w + GRID.w / 2} y={GRID.y - 12} textAnchor="middle" fill={HUE.gold} fontSize="15" fontWeight="bold" opacity={odds}>{2 * m + 1}</text>
    </g>
  ));
  const rowHeads = map(range(ROWS), (n) => {
    const show = grow(frame, 6 + n * 7, 12 + n * 7);
    const y = GRID.y + n * GRID.h;
    return (
      <g key={`r${n}`} opacity={show}>
        <MarkSvg x={GRID.x - 86} y={y + GRID.h / 2} n={n} r={8} />
        <text x={GRID.x - 12} y={y + 23} textAnchor="end" fill={HUE.gold} fontSize="16" fontWeight="bold">{fill(t.factorLine ?? "{{pow}} ×", { pow: 2 ** n })}</text>
      </g>
    );
  });
  const productCells = flatMap(range(ROWS), (n) =>
    map(range(COLS), (m) => (
      <g key={`${n}-${m}`} opacity={grow(frame, 6 + n * 7 + m, 12 + n * 7 + m)}>
        <rect x={GRID.x + m * GRID.w + 2} y={GRID.y + n * GRID.h + 2} width={GRID.w - 4} height={GRID.h - 4} rx="5" fill="rgba(246,240,228,0.08)" stroke={HUE.muted} />
        <text x={GRID.x + m * GRID.w + GRID.w / 2} y={GRID.y + n * GRID.h + 23} textAnchor="middle" fill={HUE.ink} fontSize="16" fontWeight="bold">{seatOf({ n, m })}</text>
      </g>
    ))
  );
  const exampleLines = map(examples, (p, i) => (
    <text key={i} x={500} y={190 + i * 34} fill={HUE.ink} fontSize="18" opacity={grow(frame, 78 + i * 8, 84 + i * 8)}>
      {fill(t.exampleLine ?? "", { n: p.n, m: p.m, pow: 2 ** p.n, odd: 2 * p.m + 1, code: codeOf(p) })}
    </text>
  ));
  return (
    <svg viewBox={PAL_VIEW} style={FULL_SIZE}>
      {columnHeads}
      <text x={GRID.x - 104} y={GRID.y - 12} fill={HUE.gold} fontSize="13" opacity={odds}>{t.oddHeader}</text>
      {rowHeads}
      {productCells}
      <text x={500} y={70} fill={HUE.gold} fontSize="20" fontWeight="bold" opacity={grow(frame, 56, 62)}>{t.rowsTitle}</text>
      <text x={500} y={108} fill={HUE.ink} fontSize="19" opacity={grow(frame, 60, 66)}>{t.seatFormula}</text>
      <text x={500} y={142} fill={HUE.teal} fontSize="19" fontWeight="bold" opacity={grow(frame, 68, 74)}>{t.codeFormula}</text>
      {exampleLines}
    </svg>
  );
}
