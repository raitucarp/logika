"use client";

import React from "react";
import { clamp, map, range } from "lodash-es";
import { match } from "ts-pattern";
import { grow } from "./prop-scene-kit";
import { fill } from "../labs/inv-math";
import { antiDiagonal, diagonal } from "../labs/dgn-math";
import { Bar, BeatHeads, DGN_VIEW, HUE, RowName, bookOfLabels, cellX, cellY, subscript, tuneY, type DgnSceneProps } from "./dgn-scene-kit";

const START = 8;
const PER = 14;
export const TEXT_X = 468;

/** Babak 2: Oma Tine reads the diagonal, s₁(1), s₂(2), …, and plays each beat the other way round: s̄(n) = 1 − s_n(n). */
export function FlipScene({ frame, t }: DgnSceneProps) {
  const { book, rows } = bookOfLabels(t);
  const diag = diagonal(book);
  const tune = antiDiagonal(book);
  const at = clamp(Math.floor((frame - START) / PER) + 1, 0, rows);
  const done = frame > START + rows * PER;

  return (
    <svg viewBox={DGN_VIEW} style={{ width: "100%", height: "100%" }}>
      <BeatHeads rows={rows} />
      {map(book, (row, i) => (
        <g key={i}>
          <RowName y={cellY(i + 1)} label={fill(t.rowName ?? "s{{k}}", { k: subscript(i + 1) })} />
          {map(row, (b, j) => {
            const onDiag = i === j;
            const tone = match({ lit: onDiag && j + 1 <= at, reading: j + 1 === at && !done })
              .with({ lit: false }, () => "plain" as const)
              .with({ reading: true }, () => "read" as const)
              .otherwise(() => "diagonal" as const);
            return <Bar key={j} x={cellX(j + 1)} y={cellY(i + 1)} bit={b} tone={tone} opacity={onDiag || at === 0 ? 1 : 0.55} />;
          })}
        </g>
      ))}
      <line x1={cellX(1)} x2={cellX(rows) + 34} y1={tuneY(rows) - 8} y2={tuneY(rows) - 8} stroke={HUE.muted} strokeDasharray="5 4" />
      <RowName y={tuneY(rows)} label={t.tuneName ?? "s̄"} color={HUE.teal} />
      {map(range(1, rows + 1), (n) => (
        <Bar key={n} x={cellX(n)} y={tuneY(rows)} bit={tune[n - 1] ?? 0} tone="tune" opacity={n <= at ? grow(frame, START + (n - 1) * PER + 6, START + (n - 1) * PER + 10) : 0} />
      ))}
      <text x={TEXT_X} y={80} fill={HUE.gold} fontSize="20" fontWeight="bold">{t.readTitle}</text>
      {at > 0 && (
        <text x={TEXT_X} y={124} fill={HUE.ink} fontSize="19">
          {fill(t.readLine ?? "{{k}}: {{b}} → {{f}}", { k: subscript(at), n: at, b: diag[at - 1] ?? 0, f: tune[at - 1] ?? 0 })}
        </text>
      )}
      <text x={TEXT_X} y={180} fill={HUE.teal} fontSize="22" fontWeight="bold" opacity={done ? grow(frame, START + rows * PER, START + rows * PER + 8) : 0}>
        {fill(t.tuneLine ?? "{{list}}", { list: tune.join(" ") })}
      </text>
      <text x={TEXT_X} y={222} fill={HUE.muted} fontSize="17" opacity={done ? grow(frame, START + rows * PER + 4, START + rows * PER + 12) : 0}>
        {t.flipNote}
      </text>
    </svg>
  );
}
