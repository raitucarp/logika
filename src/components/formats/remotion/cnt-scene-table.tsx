"use client";

import React from "react";
import { map, range } from "lodash-es";
import { grow } from "./prop-scene-kit";
import { fill } from "../labs/inv-math";
import { nobodysList } from "../labs/cnt-math";
import { CNT_VIEW, CellSvg, HUE, exampleOf, plainGroup } from "./cnt-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const X0 = 250;
const Y0 = 44;
const STEP = 44;
const ROW = 34;
const ROW_FRAMES = 6;
const RING_AT = 30;
const FLIP_AT = 44;
const FLIP_FRAMES = 8;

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

  const columnMarks = map(range(n), (y) => (
    <text key={`h${y}`} x={X0 + y * STEP + 17} y={Y0 - 10} textAnchor="middle" fill={HUE.muted} fontSize="15" fontWeight="bold">{shorts[y]}</text>
  ));
  const listRows = map(grid, (row, x) => {
    const at = 2 + x * ROW_FRAMES;
    const rowCells = map(row, (isOn, y) => {
      const cellRing = x === y ? ring : 0;
      return <CellSvg key={y} x={X0 + y * STEP} y={Y0 + x * ROW} isOn={isOn} ring={cellRing} />;
    });
    return (
      <g key={x} opacity={grow(frame, at, at + 5)}>
        <text x={X0 - 14} y={Y0 + x * ROW + 18} textAnchor="end" fill={HUE.ink} fontSize="16" fontWeight="bold">{fill(t.rowLabel ?? "", { x: shorts[x] })}</text>
        {rowCells}
      </g>
    );
  });
  const flippedCells = map(bar, (isOn, y) => {
    const at = flipAt(y);
    const dropY = Y0 + y * ROW + 26 + (barY - Y0 - y * ROW - 26) * grow(frame, at, at + 5);
    const fallingDot = frame >= at && frame < at + 6 ? <circle cx={X0 + y * STEP + 17} cy={dropY} r={5} fill={HUE.gold} /> : null;
    return (
      <g key={y}>
        {fallingDot}
        <CellSvg x={X0 + y * STEP} y={barY} isOn={isOn} tone="coral" opacity={grow(frame, at + 4, at + 7)} />
      </g>
    );
  });
  return (
    <svg viewBox={CNT_VIEW} style={FULL_SIZE}>
      {columnMarks}
      {listRows}
      <g opacity={grow(frame, FLIP_AT - 4, FLIP_AT)}>
        <text x={X0 - 14} y={barY + 18} textAnchor="end" fill={HUE.coral} fontSize="16" fontWeight="bold">{t.barLabel}</text>
        {flippedCells}
      </g>
      <text x={textX} y={74} fill={HUE.gold} fontSize="16" fontWeight="bold" opacity={ring}>{t.diagTitle}</text>
      <text x={textX} y={106} fill={HUE.ink} fontSize="16" opacity={grow(frame, FLIP_AT, FLIP_AT + 6)}>{t.flipLine}</text>
      <text x={textX} y={barY + 18} fill={HUE.coral} fontSize="18" fontWeight="bold" opacity={grow(frame, flipAt(n), flipAt(n) + 6)}>
        {fill(t.barLine ?? "", { bar: plainGroup(shorts, bar) })}
      </text>
      <text x={textX} y={barY + 46} fill={HUE.muted} fontSize="15" opacity={grow(frame, flipAt(n) + 10, flipAt(n) + 16)}>{t.barNote}</text>
    </svg>
  );
}
