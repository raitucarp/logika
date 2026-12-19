"use client";

import React from "react";
import { clamp, find, flatMap, map, range } from "lodash-es";
import { match } from "ts-pattern";
import { grow } from "./prop-scene-kit";
import { fill } from "../labs/inv-math";
import { fillPlan, seatOf } from "../labs/pal-math";
import { HUE, HullSvg, MarkSvg, PAL_VIEW, exampleOf, type SeatCell } from "./pal-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const HULL = { x: 100, y: 20, cell: 44 };
const GRID = { x: 128, y: 136, w: 40, h: 30 };
const ROWS = 5;
const COLS = 8;
const START = 6;
const PER = 5;

/** Babak 1: clan after clan takes every other empty seat; the array of the source fills underneath. */
export function FillScene({ frame, t }: ActProps) {
  const { seats } = exampleOf(t);
  const plan = fillPlan(seats);
  const k = clamp(Math.floor((frame - START) / PER) + 1, 0, plan.length);
  const last = k > 0 ? plan[k - 1] : null;
  const clan = k < plan.length ? plan[k].n : null;
  const at = (seat: number) => find(plan, { seat });

  const cellOf = (seat: number): SeatCell => {
    const p = at(seat);
    return match(p)
      .when((q) => q !== undefined && q.order === k - 1, (q) => ({ clan: q?.n ?? null, tone: "current" as const }))
      .when((q) => q !== undefined && q.order < k, (q) => ({ clan: q?.n ?? null, tone: "filled" as const }))
      .when((q) => q !== undefined && q.n === clan, () => ({ clan: null, tone: "next" as const }))
      .otherwise(() => ({ clan: null, tone: "empty" as const }));
  };

  const columnNumbers = map(range(COLS), (m) => (
    <text key={`c${m}`} x={GRID.x + m * GRID.w + GRID.w / 2} y={GRID.y - 10} textAnchor="middle" fill={HUE.ink} fontSize="14" fontWeight="bold">{m}</text>
  ));
  const rowLabels = map(range(ROWS), (n) => {
    const patternFill = last?.n === n ? HUE.gold : HUE.muted;
    const patternText = n === 0 ? t.rowOdd : fill(t.rowPattern ?? "", { pow: 2 ** n });
    return (
      <g key={`r${n}`}>
        <MarkSvg x={GRID.x - 18} y={GRID.y + n * GRID.h + GRID.h / 2} n={n} r={7} />
        <text x={GRID.x + COLS * GRID.w + 10} y={GRID.y + n * GRID.h + 20} fill={patternFill} fontSize="14">
          {patternText}
        </text>
      </g>
    );
  });
  const seatCells = flatMap(range(ROWS), (n) =>
    map(range(COLS), (m) => {
      const seat = seatOf({ n, m });
      const p = at(seat);
      const isShown = p !== undefined && p.order < k;
      const cellFill = p?.order === k - 1 ? HUE.teal : "rgba(246,240,228,0.08)";
      const seatNumber = isShown ? <text x={GRID.x + m * GRID.w + GRID.w / 2} y={GRID.y + n * GRID.h + 20} textAnchor="middle" fill={HUE.ink} fontSize="15" fontWeight="bold">{seat}</text> : null;
      return (
        <g key={`${n}-${m}`}>
          <rect x={GRID.x + m * GRID.w + 1} y={GRID.y + n * GRID.h + 1} width={GRID.w - 2} height={GRID.h - 2} rx="4" fill={cellFill} stroke={HUE.muted} strokeWidth="1" />
          {seatNumber}
        </g>
      );
    })
  );
  const placeLine = last ? (
    <text x={600} y={186} fill={HUE.ink} fontSize="17">
      {fill(t.placeLine ?? "⟨{{n}}, {{m}}⟩ → {{seat}}", { n: last.n, m: last.m, seat: last.seat, clan: last.n })}
    </text>
  ) : null;
  const nextLine = clan !== null ? <text x={600} y={216} fill={HUE.muted} fontSize="15">{fill(t.nextLine ?? "", { clan })}</text> : null;
  return (
    <svg viewBox={PAL_VIEW} style={FULL_SIZE}>
      <HullSvg {...HULL} seats={seats} cellOf={cellOf} bowLabel={t.bowLabel} />
      <text x={GRID.x - 34} y={GRID.y - 26} fill={HUE.muted} fontSize="13">{t.rowsCaption}</text>
      {columnNumbers}
      {rowLabels}
      {seatCells}
      <text x={600} y={150} fill={HUE.gold} fontSize="19" fontWeight="bold">{t.fillTitle}</text>
      {placeLine}
      {nextLine}
      <text x={600} y={262} fill={HUE.teal} fontSize="18" fontWeight="bold" opacity={grow(frame, START + plan.length * PER + 2, START + plan.length * PER + 10)}>
        {fill(t.doneLine ?? "", { seats })}
      </text>
    </svg>
  );
}
