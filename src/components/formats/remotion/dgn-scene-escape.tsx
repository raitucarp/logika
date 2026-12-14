"use client";

import React from "react";
import { clamp, filter, join, map, range } from "lodash-es";
import { grow } from "./prop-scene-kit";
import { fill } from "../labs/inv-math";
import { antiDiagonal } from "../labs/dgn-math";
import { Bar, BeatHeads, DGN_VIEW, HUE, RowName, bookOfLabels, cellX, cellY, subscript, tuneY, type DgnSceneProps } from "./dgn-scene-kit";
import { TEXT_X } from "./dgn-scene-flip";

const START = 6;
const PER = 12;

/**
 * Babak 3: the tune is checked against every song; song k always parts from it at beat k, so it is in no
 * row of the book. Read as sets of struck beats, the same tune is Z̄ = {n : n ∉ Z_n}.
 */
export function EscapeScene({ frame, t }: DgnSceneProps) {
  const { book, rows } = bookOfLabels(t);
  const tune = antiDiagonal(book);
  const k = clamp(Math.floor((frame - START) / PER) + 1, 0, rows);
  const end = START + rows * PER;
  const done = frame > end;
  const members = filter(range(1, rows + 1), (n) => tune[n - 1] === 1);

  return (
    <svg viewBox={DGN_VIEW} style={{ width: "100%", height: "100%" }}>
      <BeatHeads rows={rows} />
      {map(book, (row, i) => {
        const current = i + 1 === k && !done;
        return (
          <g key={i} opacity={done || current || k === 0 ? 1 : 0.4}>
            <RowName y={cellY(i + 1)} label={fill(t.rowName ?? "s{{k}}", { k: subscript(i + 1) })} color={current ? HUE.warn : HUE.ink} />
            {map(row, (b, j) => (
              <Bar key={j} x={cellX(j + 1)} y={cellY(i + 1)} bit={b} tone={i === j ? (i + 1 <= k ? "clash" : "diagonal") : "plain"} />
            ))}
          </g>
        );
      })}
      <line x1={cellX(1)} x2={cellX(rows) + 34} y1={tuneY(rows) - 8} y2={tuneY(rows) - 8} stroke={HUE.muted} strokeDasharray="5 4" />
      <RowName y={tuneY(rows)} label={t.tuneName ?? "s̄"} color={HUE.teal} />
      {map(range(1, rows + 1), (n) => (
        <Bar key={n} x={cellX(n)} y={tuneY(rows)} bit={tune[n - 1] ?? 0} tone={n === k && !done ? "clash" : "tune"} />
      ))}
      <text x={TEXT_X} y={80} fill={HUE.gold} fontSize="20" fontWeight="bold">{t.checkTitle}</text>
      {k > 0 && !done && (
        <text x={TEXT_X} y={124} fill={HUE.warn} fontSize="20" fontWeight="bold">
          {fill(t.checkLine ?? "{{k}}", { k: subscript(k), n: k, b: book[k - 1]?.[k - 1] ?? 0, f: tune[k - 1] ?? 0 })}
        </text>
      )}
      <text x={TEXT_X} y={124} fill={HUE.teal} fontSize="20" fontWeight="bold" opacity={done ? grow(frame, end, end + 8) : 0}>
        {t.escapeStamp}
      </text>
      <text x={TEXT_X} y={176} fill={HUE.ink} fontSize="19" opacity={done ? grow(frame, end + 8, end + 16) : 0}>
        {fill(t.setLine ?? "{{list}}", { list: join(members, ", ") })}
      </text>
      <text x={TEXT_X} y={214} fill={HUE.muted} fontSize="16" opacity={done ? grow(frame, end + 14, end + 22) : 0}>
        {t.setNote}
      </text>
    </svg>
  );
}
