"use client";

import React from "react";
import { map, range } from "lodash-es";
import { grow } from "./prop-scene-kit";
import { fill } from "../labs/inv-math";
import { diagonalBits, patternOf } from "../labs/red-math";
import { BitSvg, HUE, RED_VIEW, exampleOf, zName } from "./red-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const X0 = 300;
const Y0 = 34;
const STEP = 44;
const ROW = 32;
const ROW_FRAMES = 8;

/**
 * Babak 3: Iman's list Z₁, Z₂, … is fired row by row as f(Z₁), f(Z₂), …; the diagonal is read and
 * flipped, and that pattern differs from row k at place k. A list of all sets would be a list of all patterns.
 */
export function DiagonalScene({ frame, t }: ActProps) {
  const { list, names } = exampleOf(t);
  const count = list.length;
  const rows = map(list, (r) => patternOf(r, count));
  const diag = diagonalBits(list);
  const ring = grow(frame, 4 + count * ROW_FRAMES, 10 + count * ROW_FRAMES);
  const flipAt = 14 + count * ROW_FRAMES;
  const yOf = (r: number) => Y0 + r * ROW;
  const diagY = yOf(count) + 14;

  const columnNumbers = map(range(count), (c) => (
    <text key={`h${c}`} x={X0 + c * STEP + 18} y={Y0 - 8} textAnchor="middle" fill={HUE.muted} fontSize="13" fontWeight="bold">{c + 1}</text>
  ));
  const patternRows = map(rows, (bits, r) => {
    const at = 4 + r * ROW_FRAMES;
    const patternBits = map(bits, (b, c) => <BitSvg key={c} x={X0 + c * STEP} y={yOf(r)} bit={b} w={36} />);
    return (
      <g key={r} opacity={grow(frame, at, at + 4)}>
        <text x={X0 - 14} y={yOf(r) + 18} textAnchor="end" fill={HUE.ink} fontSize="16" fontWeight="bold">
          {fill(t.rowLabel ?? "", { z: zName(r + 1), name: names[r] ?? "" })}
        </text>
        {patternBits}
        <circle cx={X0 + r * STEP + 18} cy={yOf(r) + 13} r={19} fill="none" stroke={HUE.teal} strokeWidth="2.5" opacity={ring} />
        <text x={X0 + count * STEP + 2} y={yOf(r) + 18} fill={HUE.muted} fontSize="16">…</text>
      </g>
    );
  });
  const diagonalCells = map(diag, (b, c) => <BitSvg key={c} x={X0 + c * STEP} y={diagY} bit={b} tone="warn" opacity={grow(frame, flipAt + c * 2, flipAt + c * 2 + 4)} />);
  return (
    <svg viewBox={RED_VIEW} style={FULL_SIZE}>
      {columnNumbers}
      {patternRows}
      <g opacity={grow(frame, flipAt, flipAt + 6)}>
        <text x={X0 - 14} y={diagY + 18} textAnchor="end" fill={HUE.warn} fontSize="16" fontWeight="bold">{t.diagLabel}</text>
        {diagonalCells}
      </g>
      <text x={X0 + count * STEP + 34} y={70} fill={HUE.teal} fontSize="16" fontWeight="bold" opacity={ring}>{t.diagTitle}</text>
      <text x={X0 + count * STEP + 34} y={100} fill={HUE.ink} fontSize="16" opacity={grow(frame, flipAt, flipAt + 6)}>{t.flipLine}</text>
      <text x={X0 + count * STEP + 34} y={130} fill={HUE.warn} fontSize="16" fontWeight="bold" opacity={grow(frame, flipAt + 14, flipAt + 20)}>{t.notInList}</text>
      <text x={440} y={318} textAnchor="middle" fill={HUE.gold} fontSize="17" fontWeight="bold" opacity={grow(frame, 96, 104)}>{t.reduceLine}</text>
    </svg>
  );
}
