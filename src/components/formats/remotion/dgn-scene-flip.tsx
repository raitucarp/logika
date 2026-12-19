"use client";

import React from "react";
import { clamp, map, range } from "lodash-es";
import { match } from "ts-pattern";
import { grow } from "./prop-scene-kit";
import { fill } from "../labs/inv-math";
import { antiDiagonal, diagonal } from "../labs/dgn-math";
import { Bar, BeatHeads, DGN_VIEW, HUE, RowName, bookOfLabels, cellX, cellY, subscript, tuneY } from "./dgn-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const START = 8;
const PER = 14;
export const TEXT_X = 468;

/** Babak 2: Oma Tine reads the diagonal, s₁(1), s₂(2), …, and plays each beat the other way round: s̄(n) = 1 − s_n(n). */
export function FlipScene({ frame, t }: ActProps) {
  const { book, rows } = bookOfLabels(t);
  const diag = diagonal(book);
  const tune = antiDiagonal(book);
  const at = clamp(Math.floor((frame - START) / PER) + 1, 0, rows);
  const isDone = frame > START + rows * PER;

  const bookRows = map(book, (row, i) => {
    const rowBars = map(row, (b, j) => {
      const isDiagonal = i === j;
      const tone = match({ isLit: isDiagonal && j + 1 <= at, isReading: j + 1 === at && !isDone })
        .with({ isLit: false }, () => "plain" as const)
        .with({ isReading: true }, () => "read" as const)
        .otherwise(() => "diagonal" as const);
      const barOpacity = isDiagonal || at === 0 ? 1 : 0.55;
      return <Bar key={j} x={cellX(j + 1)} y={cellY(i + 1)} bit={b} tone={tone} opacity={barOpacity} />;
    });
    return (
      <g key={i}>
        <RowName y={cellY(i + 1)} label={fill(t.rowName ?? "s{{k}}", { k: subscript(i + 1) })} />
        {rowBars}
      </g>
    );
  });
  const tuneBars = map(range(1, rows + 1), (n) => {
    const tuneOpacity = n <= at ? grow(frame, START + (n - 1) * PER + 6, START + (n - 1) * PER + 10) : 0;
    return (
      <Bar key={n} x={cellX(n)} y={tuneY(rows)} bit={tune[n - 1] ?? 0} tone="tune" opacity={tuneOpacity} />
    );
  });
  const readingLine = at > 0 ? (
    <text x={TEXT_X} y={124} fill={HUE.ink} fontSize="19">
      {fill(t.readLine ?? "{{k}}: {{b}} → {{f}}", { k: subscript(at), n: at, b: diag[at - 1] ?? 0, f: tune[at - 1] ?? 0 })}
    </text>
  ) : null;
  const tuneNameOpacity = isDone ? grow(frame, START + rows * PER, START + rows * PER + 8) : 0;
  const tuneNoteOpacity = isDone ? grow(frame, START + rows * PER + 4, START + rows * PER + 12) : 0;
  return (
    <svg viewBox={DGN_VIEW} style={FULL_SIZE}>
      <BeatHeads rows={rows} />
      {bookRows}
      <line x1={cellX(1)} x2={cellX(rows) + 34} y1={tuneY(rows) - 8} y2={tuneY(rows) - 8} stroke={HUE.muted} strokeDasharray="5 4" />
      <RowName y={tuneY(rows)} label={t.tuneName ?? "s̄"} color={HUE.teal} />
      {tuneBars}
      <text x={TEXT_X} y={80} fill={HUE.gold} fontSize="20" fontWeight="bold">{t.readTitle}</text>
      {readingLine}
      <text x={TEXT_X} y={180} fill={HUE.teal} fontSize="22" fontWeight="bold" opacity={tuneNameOpacity}>
        {fill(t.tuneLine ?? "{{list}}", { list: tune.join(" ") })}
      </text>
      <text x={TEXT_X} y={222} fill={HUE.muted} fontSize="17" opacity={tuneNoteOpacity}>
        {t.flipNote}
      </text>
    </svg>
  );
}
