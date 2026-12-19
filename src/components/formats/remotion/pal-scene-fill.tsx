"use client";

import React from "react";
import { clamp, find, flatMap, map, range } from "lodash-es";
import { match } from "ts-pattern";
import { grow } from "./prop-scene-kit-parts";
import { fill } from "../labs/inv-math";
import { fillPlan, seatOf, type PalPlacement } from "../labs/pal-math";
import { HUE, HullSvg, MarkSvg, PAL_VIEW, exampleOf, type SeatCell } from "./pal-scene-kit";
import { FULL_SIZE, type ActProps, type StageLabels } from "./stage-kit";

const HULL = { x: 100, y: 20, cell: 44 };
const GRID = { x: 128, y: 136, w: 40, h: 30 };
const ROWS = 5;
const COLS = 8;
const START = 6;
const PER = 5;

const FILL_SCENE = {
  columnNumber: { y: GRID.y - 10, textAnchor: "middle", fill: HUE.ink, fontSize: "14", fontWeight: "bold" },
  rowMark: { x: GRID.x - 18, r: 7 },
  patternLabel: { x: GRID.x + COLS * GRID.w + 10, fontSize: "14" },
  seatText: { textAnchor: "middle", fill: HUE.ink, fontSize: "15", fontWeight: "bold" },
  cellBox: { width: GRID.w - 2, height: GRID.h - 2, rx: "4", stroke: HUE.muted, strokeWidth: "1" },
  placeText: { x: 600, y: 186, fill: HUE.ink, fontSize: "17" },
  nextText: { x: 600, y: 216, fill: HUE.muted, fontSize: "15" },
  captionText: { x: GRID.x - 34, y: GRID.y - 26, fill: HUE.muted, fontSize: "13" },
  titleText: { x: 600, y: 150, fill: HUE.gold, fontSize: "19", fontWeight: "bold" },
  doneText: { x: 600, y: 262, fill: HUE.teal, fontSize: "18", fontWeight: "bold" },
} as const;

interface RowLabelsProps {
  readonly last: PalPlacement | null;
  readonly t: StageLabels;
}

/** The mark of each clan and the pattern of its seats. */
function RowLabels({ last, t }: RowLabelsProps) {
  const rowLabels = map(range(ROWS), (n) => {
    const patternFill = last?.n === n ? HUE.gold : HUE.muted;
    const patternText = n === 0 ? t.rowOdd : fill(t.rowPattern ?? "", { pow: 2 ** n });
    const rowLabelKey = `r${n}`;
    const rowMarkY = GRID.y + n * GRID.h + GRID.h / 2;
    const patternLabelY = GRID.y + n * GRID.h + 20;
    return (
      <g key={rowLabelKey}>
        <MarkSvg {...FILL_SCENE.rowMark} y={rowMarkY} n={n} />
        <text {...FILL_SCENE.patternLabel} y={patternLabelY} fill={patternFill}>
          {patternText}
        </text>
      </g>
    );
  });
  return <>{rowLabels}</>;
}

interface SeatCellsProps {
  readonly at: (seat: number) => PalPlacement | undefined;
  readonly k: number;
}

/** The array of seats, filled in as the rowers sit down. */
function SeatCells({ at, k }: SeatCellsProps) {
  const seatCells = flatMap(range(ROWS), (n) =>
    map(range(COLS), (m) => {
      const seat = seatOf({ n, m });
      const p = at(seat);
      const isShown = p !== undefined && p.order < k;
      const cellFill = p?.order === k - 1 ? HUE.teal : "rgba(246,240,228,0.08)";
      const seatText = { x: GRID.x + m * GRID.w + GRID.w / 2, y: GRID.y + n * GRID.h + 20 };
      const seatNumber = isShown ? (
        <text {...seatText} {...FILL_SCENE.seatText}>
          {seat}
        </text>
      ) : null;
      const cellGroupKey = `${n}-${m}`;
      const cellBox = { x: GRID.x + m * GRID.w + 1, y: GRID.y + n * GRID.h + 1 };
      return (
        <g key={cellGroupKey}>
          <rect {...cellBox} {...FILL_SCENE.cellBox} fill={cellFill} />
          {seatNumber}
        </g>
      );
    }),
  );
  return <>{seatCells}</>;
}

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
      .when(
        (q) => q !== undefined && q.order === k - 1,
        (q) => ({ clan: q?.n ?? null, tone: "current" as const }),
      )
      .when(
        (q) => q !== undefined && q.order < k,
        (q) => ({ clan: q?.n ?? null, tone: "filled" as const }),
      )
      .when(
        (q) => q !== undefined && q.n === clan,
        () => ({ clan: null, tone: "next" as const }),
      )
      .otherwise(() => ({ clan: null, tone: "empty" as const }));
  };

  const columnNumbers = map(range(COLS), (m) => {
    const columnNumberKey = `c${m}`;
    const columnNumberX = GRID.x + m * GRID.w + GRID.w / 2;
    return (
      <text key={columnNumberKey} x={columnNumberX} {...FILL_SCENE.columnNumber}>
        {m}
      </text>
    );
  });

  const placeLine = last ? (
    <text {...FILL_SCENE.placeText}>
      {fill(t.placeLine ?? "⟨{{n}}, {{m}}⟩ → {{seat}}", { n: last.n, m: last.m, seat: last.seat, clan: last.n })}
    </text>
  ) : null;
  const nextLine = clan !== null ? <text {...FILL_SCENE.nextText}>{fill(t.nextLine ?? "", { clan })}</text> : null;
  const doneTextOpacity = grow(frame, START + plan.length * PER + 2, START + plan.length * PER + 10);
  return (
    <svg viewBox={PAL_VIEW} style={FULL_SIZE}>
      <HullSvg {...HULL} seats={seats} cellOf={cellOf} bowLabel={t.bowLabel} />
      <text {...FILL_SCENE.captionText}>{t.rowsCaption}</text>
      {columnNumbers}
      <RowLabels last={last} t={t} />
      <SeatCells at={at} k={k} />
      <text {...FILL_SCENE.titleText}>{t.fillTitle}</text>
      {placeLine}
      {nextLine}
      <text {...FILL_SCENE.doneText} opacity={doneTextOpacity}>
        {fill(t.doneLine ?? "", { seats })}
      </text>
    </svg>
  );
}
