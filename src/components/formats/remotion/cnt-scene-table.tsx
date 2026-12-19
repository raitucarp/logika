"use client";

import React from "react";
import { map, range } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { fill } from "../labs/inv-math";
import { nobodysList, type Grid, type Members } from "../labs/cnt-math";
import { CellSvg } from "./cnt-scene-kit";
import { CNT_VIEW, HUE, exampleOf, plainGroup } from "./cnt-scene-kit-parts";
import { FULL_SIZE, type ActProps, type StageLabels } from "./stage-kit";

const X0 = 250;
const Y0 = 44;
const STEP = 44;
const ROW = 34;
const ROW_FRAMES = 6;
const RING_AT = 30;
const FLIP_AT = 44;
const FLIP_FRAMES = 8;

const TABLE_SCENE = {
  columnMark: { y: Y0 - 10, textAnchor: "middle", fill: HUE.muted, fontSize: "15", fontWeight: "bold" },
  rowText: { x: X0 - 14, textAnchor: "end", fill: HUE.ink, fontSize: "16", fontWeight: "bold" },
  drop: { r: 5, fill: HUE.gold },
  flippedCell: { tone: "coral" },
  barText: { x: X0 - 14, textAnchor: "end", fill: HUE.coral, fontSize: "16", fontWeight: "bold" },
  diagText: { y: 74, fill: HUE.gold, fontSize: "16", fontWeight: "bold" },
  flipText: { y: 106, fill: HUE.ink, fontSize: "16" },
  barLineText: { fill: HUE.coral, fontSize: "18", fontWeight: "bold" },
  noteText: { fill: HUE.muted, fontSize: "15" },
} as const;

interface ListRowsProps {
  readonly frame: number;
  readonly grid: Grid;
  readonly ring: number;
  readonly shorts: string[];
  readonly t: StageLabels;
}

/** The list of sets as rows of lit and dark cells. */
function ListRows({ frame, grid, ring, shorts, t }: ListRowsProps) {
  const listRows = map(grid, (row, x) => {
    const at = 2 + x * ROW_FRAMES;
    const rowCells = map(row, (isOn, y) => {
      const cellRing = x === y ? ring : 0;
      return <CellSvg key={y} x={X0 + y * STEP} y={Y0 + x * ROW} isOn={isOn} ring={cellRing} />;
    });
    const rowGroupOpacity = grow(frame, at, at + 5);
    const rowTextY = Y0 + x * ROW + 18;
    return (
      <g key={x} opacity={rowGroupOpacity}>
        <text {...TABLE_SCENE.rowText} y={rowTextY}>
          {fill(t.rowLabel ?? "", { x: shorts[x] })}
        </text>
        {rowCells}
      </g>
    );
  });
  return <>{listRows}</>;
}

interface FlippedBarProps {
  readonly frame: number;
  readonly bar: Members;
  readonly flipAt: (y: number) => number;
  readonly barY: number;
  readonly t: StageLabels;
}

/** The diagonal flipped cell by cell: the set that is nobody's. */
function FlippedBar({ frame, bar, flipAt, barY, t }: FlippedBarProps) {
  const flippedCells = map(bar, (isOn, y) => {
    const at = flipAt(y);
    const dropY = Y0 + y * ROW + 26 + (barY - Y0 - y * ROW - 26) * grow(frame, at, at + 5);
    const dropCx = X0 + y * STEP + 17;
    const fallingDot = frame >= at && frame < at + 6 ? <circle cx={dropCx} cy={dropY} {...TABLE_SCENE.drop} /> : null;
    const flippedCellOpacity = grow(frame, at + 4, at + 7);
    return (
      <g key={y}>
        {fallingDot}
        <CellSvg x={X0 + y * STEP} y={barY} isOn={isOn} {...TABLE_SCENE.flippedCell} opacity={flippedCellOpacity} />
      </g>
    );
  });
  const barGroupOpacity = grow(frame, FLIP_AT - 4, FLIP_AT);
  const barTextY = barY + 18;
  return (
    <g opacity={barGroupOpacity}>
      <text {...TABLE_SCENE.barText} y={barTextY}>
        {t.barLabel}
      </text>
      {flippedCells}
    </g>
  );
}

/**
 * Babak 2: Mpok Romlah's sheet. Row x is the guest list g(x); the diagonal asks whether house x is on its own
 * list; flipping it house by house writes the list nobody holds, A̅ = {x ∈ A | x ∉ g(x)}.
 */
export function TableScene({ frame, t }: ActProps) {
  const { shorts, grid } = exampleOf(t);
  const n = shorts.length;
  const bar = nobodysList(grid);
  const ring = grow(frame, RING_AT, RING_AT + 8);
  const barY = Y0 + n * ROW + 18;
  const textX = X0 + n * STEP + 56;
  const flipAt = (y: number) => FLIP_AT + y * FLIP_FRAMES;

  const columnMarks = map(range(n), (y) => {
    const columnMarkKey = `h${y}`;
    const columnMarkX = X0 + y * STEP + 17;
    return (
      <text key={columnMarkKey} x={columnMarkX} {...TABLE_SCENE.columnMark}>
        {shorts[y]}
      </text>
    );
  });

  const flipTextOpacity = grow(frame, FLIP_AT, FLIP_AT + 6);
  const barLineText = { x: textX, y: barY + 18, opacity: grow(frame, flipAt(n), flipAt(n) + 6) };
  const noteText = { x: textX, y: barY + 46, opacity: grow(frame, flipAt(n) + 10, flipAt(n) + 16) };
  return (
    <svg viewBox={CNT_VIEW} style={FULL_SIZE}>
      {columnMarks}
      <ListRows frame={frame} grid={grid} ring={ring} shorts={shorts} t={t} />
      <FlippedBar frame={frame} bar={bar} flipAt={flipAt} barY={barY} t={t} />
      <text x={textX} {...TABLE_SCENE.diagText} opacity={ring}>
        {t.diagTitle}
      </text>
      <text x={textX} {...TABLE_SCENE.flipText} opacity={flipTextOpacity}>
        {t.flipLine}
      </text>
      <text {...barLineText} {...TABLE_SCENE.barLineText}>
        {fill(t.barLine ?? "", { bar: plainGroup(shorts, bar) })}
      </text>
      <text {...noteText} {...TABLE_SCENE.noteText}>
        {t.barNote}
      </text>
    </svg>
  );
}
