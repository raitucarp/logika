"use client";

import React from "react";
import { clamp, filter, join, map, range } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { fill } from "../labs/inv-math";
import { antiDiagonal } from "../labs/dgn-math";
import { Bar, BeatHeads, DGN_VIEW, HUE, RowName, bookOfLabels, cellX, cellY, subscript, tuneY } from "./dgn-scene-kit";
import { TEXT_X } from "./dgn-scene-flip";
import { FULL_SIZE, type ActProps } from "./stage-kit";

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
export function EscapeScene({ frame, t }: ActProps) {
  const { book, rows } = bookOfLabels(t);
  const tune = antiDiagonal(book);
  const k = clamp(Math.floor((frame - START) / PER) + 1, 0, rows);
  const end = START + rows * PER;
  const isDone = frame > end;
  const members = filter(range(1, rows + 1), (n) => tune[n - 1] === 1);

  const bookRows = map(book, (row, i) => {
    const isCurrent = i + 1 === k && !isDone;
    const rowOpacity = isDone || isCurrent || k === 0 ? 1 : 0.4;
    const rowColor = isCurrent ? HUE.warn : HUE.ink;
    const rowBars = map(row, (b, j) => {
      const diagonalTone = i + 1 <= k ? "clash" : "diagonal";
      const barTone = i === j ? diagonalTone : "plain";
      const bar = { x: cellX(j + 1), y: cellY(i + 1) };
      return <Bar key={j} {...bar} bit={b} tone={barTone} />;
    });
    const songName = { y: cellY(i + 1), label: fill(t.rowName ?? "s{{k}}", { k: subscript(i + 1) }) } as const;
    return (
      <g key={i} opacity={rowOpacity}>
        <RowName {...songName} color={rowColor} />
        {rowBars}
      </g>
    );
  });
  const tuneBars = map(range(1, rows + 1), (n) => {
    const tuneTone = n === k && !isDone ? "clash" : "tune";
    const tuneBarBit = tune[n - 1] ?? 0;
    return <Bar key={n} x={cellX(n)} y={tuneY(rows)} bit={tuneBarBit} tone={tuneTone} />;
  });
  const checkLine =
    k > 0 && !isDone ? (
      <text {...ESCAPE_SCENE.checkText}>
        {fill(t.checkLine ?? "{{k}}", { k: subscript(k), n: k, b: book[k - 1]?.[k - 1] ?? 0, f: tune[k - 1] ?? 0 })}
      </text>
    ) : null;
  const verdictOpacity = isDone ? grow(frame, end, end + 8) : 0;
  const reasonOpacity = isDone ? grow(frame, end + 8, end + 16) : 0;
  const resultOpacity = isDone ? grow(frame, end + 14, end + 22) : 0;
  const rule = { x2: cellX(rows) + 34, y1: tuneY(rows) - 8, y2: tuneY(rows) - 8 };
  const tuneNameLabel = t.tuneName ?? "s̄";
  return (
    <svg viewBox={DGN_VIEW} style={FULL_SIZE}>
      <BeatHeads rows={rows} />
      {bookRows}
      <line {...ESCAPE_SCENE.rule} {...rule} />
      <RowName y={tuneY(rows)} label={tuneNameLabel} color={HUE.teal} />
      {tuneBars}
      <text {...ESCAPE_SCENE.checkTitle}>{t.checkTitle}</text>
      {checkLine}
      <text {...ESCAPE_SCENE.verdictText} opacity={verdictOpacity}>
        {t.escapeStamp}
      </text>
      <text {...ESCAPE_SCENE.setText} opacity={reasonOpacity}>
        {fill(t.setLine ?? "{{list}}", { list: join(members, ", ") })}
      </text>
      <text {...ESCAPE_SCENE.noteText} opacity={resultOpacity}>
        {t.setNote}
      </text>
    </svg>
  );
}
