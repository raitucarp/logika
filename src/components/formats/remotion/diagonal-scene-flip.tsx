"use client";

import React from "react";
import { clamp, map, range, join } from "lodash-es";
import { match } from "ts-pattern";
import { grow } from "./prop-scene-kit-parts";
import { fill } from "../labs/inverse-math-text";
import { antiDiagonal, diagonal } from "../labs/diagonal-math";
import {
  Bar,
  BeatHeads,
  DIAGONAL_VIEW,
  HUE,
  RowName,
  bookOfLabels,
  cellX,
  cellY,
  subscript,
  tuneY,
} from "./diagonal-scene-kit";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import type { Bit } from "../labs/diagonal-math";
import * as Drawing from "@/components/ui/Drawing";

const START = 8;
const PER = 14;
export const TEXT_X = 468;

const FLIP_SCENE = {
  tuneBar: { tone: "tune" },
  readText: { x: TEXT_X, y: 124, fill: HUE.ink, fontSize: "19" },
  rule: { x1: cellX(1), stroke: HUE.muted, strokeDasharray: "5 4" },
  readTitle: { x: TEXT_X, y: 80, fill: HUE.gold, fontSize: "20", fontWeight: "bold" },
  tuneText: { x: TEXT_X, y: 180, fill: HUE.teal, fontSize: "22", fontWeight: "bold" },
  noteText: { x: TEXT_X, y: 222, fill: HUE.muted, fontSize: "17" },
} as const;

const whenNotLit = () => "plain" as const;
const whenReading = () => "read" as const;
const otherwiseTone = () => "diagonal" as const;

/** Babak 2: Oma Tine reads the diagonal, s₁(1), s₂(2), …, and plays each beat the other way round: s̄(n) = 1 − s_n(n). */
export function FlipScene({ frame, labels }: ActionProps) {
  const { book, rows } = bookOfLabels(labels);
  const otherDiagonal = diagonal(book);
  const tune = antiDiagonal(book);
  const at = clamp(Math.floor((frame - START) / PER) + 1, 0, rows);
  const isDone = frame > START + rows * PER;
  const renderBookRow = (row: Bit[], index: number) => {
    const renderRowBar = (bit: Bit, otherIndex: number) => {
      const isDiagonal = index === otherIndex;
      const tone = match({ isLit: isDiagonal && otherIndex + 1 <= at, isReading: otherIndex + 1 === at && !isDone })
        .with({ isLit: false }, whenNotLit)
        .with({ isReading: true }, whenReading)
        .otherwise(otherwiseTone);
      const barOpacity = isDiagonal || at === 0 ? 1 : 0.55;
      const bar = { x: cellX(otherIndex + 1), y: cellY(index + 1) };
      return <Bar key={otherIndex} {...bar} bit={bit} tone={tone} opacity={barOpacity} />;
    };
    const rowBars = map(row, renderRowBar);
    const songName = {
      y: cellY(index + 1),
      label: fill(labels.rowName ?? "s{{k}}", { k: subscript(index + 1) }),
    } as const;
    return (
      <Drawing.Group key={index}>
        <RowName {...songName} />
        {rowBars}
      </Drawing.Group>
    );
  };

  const bookRows = map(book, renderBookRow);
  const renderTuneBar = (row: number) => {
    const tuneOpacity = row <= at ? grow(frame, START + (row - 1) * PER + 6, START + (row - 1) * PER + 10) : 0;
    const tuneBarBit = tune[row - 1] ?? 0;
    return (
      <Bar key={row} x={cellX(row)} y={tuneY(rows)} bit={tuneBarBit} {...FLIP_SCENE.tuneBar} opacity={tuneOpacity} />
    );
  };
  const tuneBars = map(range(1, rows + 1), renderTuneBar);
  const readingLine =
    at > 0 ? (
      <Drawing.Text {...FLIP_SCENE.readText}>
        {fill(labels.readLine ?? "{{k}}: {{b}} → {{f}}", {
          k: subscript(at),
          n: at,
          b: otherDiagonal[at - 1] ?? 0,
          f: tune[at - 1] ?? 0,
        })}
      </Drawing.Text>
    ) : null;
  const tuneNameOpacity = isDone ? grow(frame, START + rows * PER, START + rows * PER + 8) : 0;
  const tuneNoteOpacity = isDone ? grow(frame, START + rows * PER + 4, START + rows * PER + 12) : 0;
  const rule = { x2: cellX(rows) + 34, y1: tuneY(rows) - 8, y2: tuneY(rows) - 8 };
  const tuneNameLabel = labels.tuneName ?? "s̄";
  return (
    <Drawing.Canvas viewBox={DIAGONAL_VIEW} style={FULL_SIZE}>
      <BeatHeads rows={rows} />
      {bookRows}
      <Drawing.Line {...FLIP_SCENE.rule} {...rule} />
      <RowName y={tuneY(rows)} label={tuneNameLabel} color={HUE.teal} />
      {tuneBars}
      <Drawing.Text {...FLIP_SCENE.readTitle}>{labels.readTitle}</Drawing.Text>
      {readingLine}
      <Drawing.Text {...FLIP_SCENE.tuneText} opacity={tuneNameOpacity}>
        {fill(labels.tuneLine ?? "{{list}}", { list: join(tune, " ") })}
      </Drawing.Text>
      <Drawing.Text {...FLIP_SCENE.noteText} opacity={tuneNoteOpacity}>
        {labels.flipNote}
      </Drawing.Text>
    </Drawing.Canvas>
  );
}
