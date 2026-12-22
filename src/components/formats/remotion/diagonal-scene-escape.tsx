"use client";

import React from "react";
import { clamp, filter, join, map, range } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { fill } from "../labs/inverse-math-text";
import { antiDiagonal } from "../labs/diagonal-math";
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
import { TEXT_X } from "./diagonal-scene-flip";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import type { Bit } from "../labs/diagonal-math";
import * as Drawing from "@/components/ui/Drawing";

const START = 6;
const PER = 12;

const ESCAPE_SCENE = {
  checkText: { x: TEXT_X, y: 124, fill: HUE.warn, fontSize: "20", fontWeight: "bold" },
  rule: { x1: cellX(1), stroke: HUE.muted, strokeDasharray: "5 4" },
  checkTitle: { x: TEXT_X, y: 80, fill: HUE.gold, fontSize: "20", fontWeight: "bold" },
  verdictText: { x: TEXT_X, y: 124, fill: HUE.teal, fontSize: "20", fontWeight: "bold" },
  setText: { x: TEXT_X, y: 176, fill: HUE.ink, fontSize: "19" },
  noteText: { x: TEXT_X, y: 214, fill: HUE.muted, fontSize: "16" },
} as const;

/**
 * Babak 3: the tune is checked against every song; song k always parts from it at beat k, so it is in no
 * row of the book. Read as sets of struck beats, the same tune is Z̄ = {n : n ∉ Z_n}.
 */
export function EscapeScene({ frame, labels }: ActionProps) {
  const { book, rows } = bookOfLabels(labels);
  const tune = antiDiagonal(book);
  const songNumber = clamp(Math.floor((frame - START) / PER) + 1, 0, rows);
  const end = START + rows * PER;
  const isDone = frame > end;
  const isStruckBeat = (row: number) => tune[row - 1] === 1;
  const members = filter(range(1, rows + 1), isStruckBeat);
  const renderBookRow = (row: Bit[], index: number) => {
    const isCurrent = index + 1 === songNumber && !isDone;
    const rowOpacity = isDone || isCurrent || songNumber === 0 ? 1 : 0.4;
    const rowColor = isCurrent ? HUE.warn : HUE.ink;
    const renderRowBar = (bit: Bit, otherIndex: number) => {
      const diagonalTone = index + 1 <= songNumber ? "clash" : "diagonal";
      const barTone = index === otherIndex ? diagonalTone : "plain";
      const bar = { x: cellX(otherIndex + 1), y: cellY(index + 1) };
      return <Bar key={otherIndex} {...bar} bit={bit} tone={barTone} />;
    };
    const rowBars = map(row, renderRowBar);
    const songName = {
      y: cellY(index + 1),
      label: fill(labels.rowName ?? "s{{k}}", { k: subscript(index + 1) }),
    } as const;
    return (
      <Drawing.Group key={index} opacity={rowOpacity}>
        <RowName {...songName} color={rowColor} />
        {rowBars}
      </Drawing.Group>
    );
  };

  const bookRows = map(book, renderBookRow);
  const renderTuneBar = (row: number) => {
    const tuneTone = row === songNumber && !isDone ? "clash" : "tune";
    const tuneBarBit = tune[row - 1] ?? 0;
    return <Bar key={row} x={cellX(row)} y={tuneY(rows)} bit={tuneBarBit} tone={tuneTone} />;
  };
  const tuneBars = map(range(1, rows + 1), renderTuneBar);
  const checkLine =
    songNumber > 0 && !isDone ? (
      <Drawing.Text {...ESCAPE_SCENE.checkText}>
        {fill(labels.checkLine ?? "{{k}}", {
          k: subscript(songNumber),
          n: songNumber,
          b: book[songNumber - 1]?.[songNumber - 1] ?? 0,
          f: tune[songNumber - 1] ?? 0,
        })}
      </Drawing.Text>
    ) : null;
  const verdictOpacity = isDone ? grow(frame, end, end + 8) : 0;
  const reasonOpacity = isDone ? grow(frame, end + 8, end + 16) : 0;
  const resultOpacity = isDone ? grow(frame, end + 14, end + 22) : 0;
  const rule = { x2: cellX(rows) + 34, y1: tuneY(rows) - 8, y2: tuneY(rows) - 8 };
  const tuneNameLabel = labels.tuneName ?? "s̄";
  return (
    <Drawing.Canvas viewBox={DIAGONAL_VIEW} style={FULL_SIZE}>
      <BeatHeads rows={rows} />
      {bookRows}
      <Drawing.Line {...ESCAPE_SCENE.rule} {...rule} />
      <RowName y={tuneY(rows)} label={tuneNameLabel} color={HUE.teal} />
      {tuneBars}
      <Drawing.Text {...ESCAPE_SCENE.checkTitle}>{labels.checkTitle}</Drawing.Text>
      {checkLine}
      <Drawing.Text {...ESCAPE_SCENE.verdictText} opacity={verdictOpacity}>
        {labels.escapeStamp}
      </Drawing.Text>
      <Drawing.Text {...ESCAPE_SCENE.setText} opacity={reasonOpacity}>
        {fill(labels.setLine ?? "{{list}}", { list: join(members, ", ") })}
      </Drawing.Text>
      <Drawing.Text {...ESCAPE_SCENE.noteText} opacity={resultOpacity}>
        {labels.setNote}
      </Drawing.Text>
    </Drawing.Canvas>
  );
}
