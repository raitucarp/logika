"use client";

import React from "react";
import { map } from "lodash-es";
import { grow } from "./prop-scene-kit";
import { fill } from "../labs/inv-math";
import { Bar, BeatHeads, GRID, HUE, DGN_VIEW, RowName, bookOfLabels, cellX, cellY, subscript } from "./dgn-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const START = 6;
const PER_ROW = 9;
const PER_BEAT = 1.1;

/** Babak 1: Rio opens his songbook; song after song appears, each an endless line of strikes (1) and rests (0). */
export function BookScene({ frame, t }: ActProps) {
  const { book, titles, rows } = bookOfLabels(t);
  const rowsDone = START + rows * PER_ROW;

  const bookRows = map(book, (row, i) => {
    const k = i + 1;
    const from = START + i * PER_ROW;
    const rowBars = map(row, (b, j) => (
      <Bar key={j} x={cellX(j + 1)} y={cellY(k)} bit={b} opacity={grow(frame, from + j * PER_BEAT, from + j * PER_BEAT + 3)} />
    ));
    return (
      <g key={k} opacity={grow(frame, from, from + 4)}>
        <RowName y={cellY(k)} label={fill(t.rowName ?? "s{{k}}", { k: subscript(k) })} />
        {rowBars}
        <text x={cellX(9) + 30} y={cellY(k) + 17} fill={HUE.muted} fontSize="14">{titles[i] ?? ""}</text>
      </g>
    );
  });
  return (
    <svg viewBox={DGN_VIEW} style={FULL_SIZE}>
      <BeatHeads rows={rows} />
      {bookRows}
      <text x={GRID.x} y={300} fill={HUE.gold} fontSize="20" fontWeight="bold" opacity={grow(frame, rowsDone, rowsDone + 8)}>
        {t.claimLine}
      </text>
    </svg>
  );
}
