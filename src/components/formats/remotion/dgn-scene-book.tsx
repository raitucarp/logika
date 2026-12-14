"use client";

import React from "react";
import { map } from "lodash-es";
import { grow } from "./prop-scene-kit";
import { fill } from "../labs/inv-math";
import { Bar, BeatHeads, GRID, HUE, DGN_VIEW, RowName, bookOfLabels, cellX, cellY, subscript, type DgnSceneProps } from "./dgn-scene-kit";

const START = 6;
const PER_ROW = 9;
const PER_BEAT = 1.1;

/** Babak 1: Rio opens his songbook; song after song appears, each an endless line of strikes (1) and rests (0). */
export function BookScene({ frame, t }: DgnSceneProps) {
  const { book, titles, rows } = bookOfLabels(t);
  const rowsDone = START + rows * PER_ROW;

  return (
    <svg viewBox={DGN_VIEW} style={{ width: "100%", height: "100%" }}>
      <BeatHeads rows={rows} />
      {map(book, (row, i) => {
        const k = i + 1;
        const from = START + i * PER_ROW;
        return (
          <g key={k} opacity={grow(frame, from, from + 4)}>
            <RowName y={cellY(k)} label={fill(t.rowName ?? "s{{k}}", { k: subscript(k) })} />
            {map(row, (b, j) => (
              <Bar key={j} x={cellX(j + 1)} y={cellY(k)} bit={b} opacity={grow(frame, from + j * PER_BEAT, from + j * PER_BEAT + 3)} />
            ))}
            <text x={cellX(9) + 30} y={cellY(k) + 17} fill={HUE.muted} fontSize="14">{titles[i] ?? ""}</text>
          </g>
        );
      })}
      <text x={GRID.x} y={300} fill={HUE.gold} fontSize="20" fontWeight="bold" opacity={grow(frame, rowsDone, rowsDone + 8)}>
        {t.claimLine}
      </text>
    </svg>
  );
}
