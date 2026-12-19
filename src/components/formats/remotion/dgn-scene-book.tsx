"use client";

import React from "react";
import { map } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { fill } from "../labs/inv-math";
import { Bar, BeatHeads, GRID, HUE, DGN_VIEW, RowName, bookOfLabels, cellX, cellY, subscript } from "./dgn-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const START = 6;
const PER_ROW = 9;
const PER_BEAT = 1.1;

const BOOK_SCENE = {
  songTitle: { x: cellX(9) + 30, fill: HUE.muted, fontSize: "14" },
  claimText: { x: GRID.x, y: 300, fill: HUE.gold, fontSize: "20", fontWeight: "bold" },
} as const;

/** Babak 1: Rio opens his songbook; song after song appears, each an endless line of strikes (1) and rests (0). */
export function BookScene({ frame, t }: ActProps) {
  const { book, titles, rows } = bookOfLabels(t);
  const rowsDone = START + rows * PER_ROW;

  const bookRows = map(book, (row, i) => {
    const k = i + 1;
    const from = START + i * PER_ROW;
    const rowBars = map(row, (b, j) => {
      const bar = { x: cellX(j + 1), y: cellY(k), opacity: grow(frame, from + j * PER_BEAT, from + j * PER_BEAT + 3) };
      return <Bar key={j} {...bar} bit={b} />;
    });
    const songRowOpacity = grow(frame, from, from + 4);
    const songNameLabel = fill(t.rowName ?? "s{{k}}", { k: subscript(k) });
    const songTitleY = cellY(k) + 17;
    return (
      <g key={k} opacity={songRowOpacity}>
        <RowName y={cellY(k)} label={songNameLabel} />
        {rowBars}
        <text {...BOOK_SCENE.songTitle} y={songTitleY}>
          {titles[i] ?? ""}
        </text>
      </g>
    );
  });
  const claimTextOpacity = grow(frame, rowsDone, rowsDone + 8);
  return (
    <svg viewBox={DGN_VIEW} style={FULL_SIZE}>
      <BeatHeads rows={rows} />
      {bookRows}
      <text {...BOOK_SCENE.claimText} opacity={claimTextOpacity}>
        {t.claimLine}
      </text>
    </svg>
  );
}
