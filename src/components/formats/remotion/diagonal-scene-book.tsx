"use client";

import React from "react";
import { map } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { fill } from "../labs/inverse-math-text";
import {
  Bar,
  BeatHeads,
  GRID,
  HUE,
  DIAGONAL_VIEW,
  RowName,
  bookOfLabels,
  cellX,
  cellY,
  subscript,
} from "./diagonal-scene-kit";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import type { Bit } from "../labs/diagonal-math";
import * as Drawing from "@/components/ui/Drawing";

const START = 6;
const PER_ROW = 9;
const PER_BEAT = 1.1;

const BOOK_SCENE = {
  songTitle: { x: cellX(9) + 30, fill: HUE.muted, fontSize: "14" },
  claimText: { x: GRID.x, y: 300, fill: HUE.gold, fontSize: "20", fontWeight: "bold" },
} as const;

/** Babak 1: Rio opens his songbook; song after song appears, each an endless line of strikes (1) and rests (0). */
export function BookScene({ frame, labels }: ActionProps) {
  const { book, titles, rows } = bookOfLabels(labels);
  const rowsDone = START + rows * PER_ROW;
  const renderBookRow = (row: Bit[], index: number) => {
    const songNumber = index + 1;
    const from = START + index * PER_ROW;
    const renderRowBar = (bit: Bit, index: number) => {
      const bar = {
        x: cellX(index + 1),
        y: cellY(songNumber),
        opacity: grow(frame, from + index * PER_BEAT, from + index * PER_BEAT + 3),
      };
      return <Bar key={index} {...bar} bit={bit} />;
    };
    const rowBars = map(row, renderRowBar);
    const songRowOpacity = grow(frame, from, from + 4);
    const songNameLabel = fill(labels.rowName ?? "s{{k}}", { k: subscript(songNumber) });
    const songTitleY = cellY(songNumber) + 17;
    const songTitle = titles[index] ?? "";
    return (
      <Drawing.Group key={songNumber} opacity={songRowOpacity}>
        <RowName y={cellY(songNumber)} label={songNameLabel} />
        {rowBars}
        <Drawing.Text {...BOOK_SCENE.songTitle} y={songTitleY}>
          {songTitle}
        </Drawing.Text>
      </Drawing.Group>
    );
  };

  const bookRows = map(book, renderBookRow);
  const claimTextOpacity = grow(frame, rowsDone, rowsDone + 8);
  return (
    <Drawing.Canvas viewBox={DIAGONAL_VIEW} style={FULL_SIZE}>
      <BeatHeads rows={rows} />
      {bookRows}
      <Drawing.Text {...BOOK_SCENE.claimText} opacity={claimTextOpacity}>
        {labels.claimLine}
      </Drawing.Text>
    </Drawing.Canvas>
  );
}
