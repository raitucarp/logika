"use client";

import React from "react";
import { map, range } from "lodash-es";
import { grow } from "./prop-scene-kit";
import { FieldSvg, HUE, RakeSvg, TrailSvg, ZIG_VIEW } from "./zig-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const X = 70;
const Y = 74;
const CELL = 44;
const ROWS = 5;
const COLS = 8;
const START = 6;
const STEP = 6;
const OFF = START + COLS * STEP;

/** Babak 1: Mas Hasan's way, row by row. Row 0 fills up and runs off the edge; the count climbs forever, row 1 never gets a number. */
export function RowsScene({ frame, t }: ActProps) {
  const p = Math.max(0, (frame - START) / STEP);
  const reached = Math.min(COLS, Math.floor(p) + 1);
  const count = frame < OFF ? Math.max(0, reached - 1) : COLS + Math.floor((frame - OFF) * 1.6);
  const rakeM = Math.min(COLS - 0.5, p);
  const pulse = frame >= OFF ? 0.55 + 0.45 * Math.sin(frame / 3) : 0;
  const right = X + COLS * CELL;

  const firstRowTrail = map(range(COLS), (m) => ({ n: 0, m }));
  const rowMarks = map(range(1, ROWS), (n) => (
    <text key={n} x={X - 34} y={Y + n * CELL + CELL / 2 + 6} textAnchor="middle" fill={HUE.warn} fontSize="16" fontWeight="bold" opacity={grow(frame, 66, 76)}>✕</text>
  ));
  return (
    <svg viewBox={ZIG_VIEW} style={FULL_SIZE}>
      <FieldSvg
        x={X}
        y={Y}
        cell={CELL}
        rows={ROWS}
        columns={COLS}
        title={t.hasanTitle}
        look={(n, m) => (n === 0 ? { salt: grow(frame, START + m * STEP, START + m * STEP + 4), text: String(m) } : { salt: 0 })}
      />
      <TrailSvg x={X} y={Y} cell={CELL} points={firstRowTrail} p={Math.min(COLS - 1, p)} />
      <RakeSvg x={X + rakeM * CELL + CELL / 2} y={Y + CELL / 2 + 6} />
      <g opacity={pulse}>
        <path d={`M${right + 10} ${Y + CELL / 2} H${right + 56}`} stroke={HUE.warn} strokeWidth="4" />
        <path d={`M${right + 56} ${Y + CELL / 2 - 9} L${right + 70} ${Y + CELL / 2} L${right + 56} ${Y + CELL / 2 + 9} Z`} fill={HUE.warn} />
        <text x={right + 40} y={Y + CELL / 2 - 14} textAnchor="middle" fill={HUE.warn} fontSize="18" fontWeight="bold">…</text>
      </g>
      <text x={520} y={150} fill={HUE.gold} fontSize="22" fontWeight="bold">{`${t.countPrefix ?? "#"} ${count}`}</text>
      <text x={520} y={180} fill={HUE.ink} fontSize="18">{`⟨0, ${count}⟩`}</text>
      <text x={520} y={232} fill={HUE.warn} fontSize="17" fontWeight="bold" opacity={grow(frame, 66, 76)}>{t.neverLine}</text>
      <text x={520} y={262} fill={HUE.muted} fontSize="16" opacity={grow(frame, 80, 90)}>{t.neverNote}</text>
      {rowMarks}
    </svg>
  );
}
