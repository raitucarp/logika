"use client";

import React from "react";
import { flatMap, head, last, map, range, round } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { Line } from "./int-scene-kit";
import { HUE, INT_VIEW, LINE_HUES } from "./int-scene-kit-parts";
import { boxInWindow, boxText, pairText, signed, slip } from "../labs/int-math";
import { FULL_SIZE, type ActProps } from "./stage-kit";

/** The board shows slips with masuk and keluar 0 … 6; the boxes light up in this order. */
const SIZE = 7;
const ORDER = [0, 1, -1, 2, -2, 3, -3];
const CELL = 32;
const ORIGIN = { x: 92, y: 290 };
const cx = (m: number) => ORIGIN.x + m * CELL;
const cy = (k: number) => ORIGIN.y - k * CELL;
/** The frame each box's line starts to draw. */
const startOf = (i: number) => 8 + i * 9;
/** The box of balance d, named by its simplest slip. */
const simplestOf = (d: number) => slip(Math.max(d, 0), Math.max(-d, 0));

const BOARD_SCENE = {
  columnNumber: { y: ORIGIN.y + 28, size: 14, color: HUE.muted },
  rowNumber: { x: ORIGIN.x - 24, size: 14, color: HUE.muted },
  band: { strokeWidth: "5", strokeLinecap: "round", opacity: 0.85 },
  origin: { r: 11, fill: "none", strokeWidth: "2.5" },
  boxDot: { r: 5, fill: HUE.ink, opacity: 0.85 },
  swatch: { x: 400, width: 22, height: 6, rx: 3 },
  listText: { x: 432, anchor: "start", size: 16 },
  balanceText: { x: 850, anchor: "end", size: 15, color: HUE.muted },
  boardTitle: { x: ORIGIN.x + ((SIZE - 1) * CELL) / 2, y: 26, size: 17 },
  masukText: { x: cx(SIZE - 1) + 30, y: ORIGIN.y + 28, anchor: "start", size: 14, color: HUE.in },
  keluarText: { x: ORIGIN.x - 40, y: cy(SIZE - 1) - 22, anchor: "start", size: 14, color: HUE.out },
  quotientText: { x: 625, y: 300, size: 26, color: HUE.gold },
} as const;

/**
 * Babak 2: the quarter-plane ℕ² of slips. One box after another lights up as a diagonal line that runs on past
 * the board's edge; the legend names each box by its simplest slip, and at the end ℤ = ℕ²/∼ is the set of boxes.
 */
export function BoardScene({ frame, t }: ActProps) {
  const dots = flatMap(range(SIZE), (k) => map(range(SIZE), (m) => ({ m, k })));
  const quotient = grow(frame, 80, 92);
  const axisNumbers = map(range(SIZE), (n) => {
    const axisMarkKey = `ax${n}`;
    const rowNumberY = cy(n) + 5;
    return (
      <g key={axisMarkKey}>
        <Line x={cx(n)} {...BOARD_SCENE.columnNumber} text={String(n)} />
        <Line {...BOARD_SCENE.rowNumber} y={rowNumberY} text={String(n)} />
      </g>
    );
  });
  const differenceBands = map(ORDER, (d, i) => {
    const members = boxInWindow(simplestOf(d), SIZE);
    const a = head(members);
    const b = last(members);
    const p = grow(frame, startOf(i), startOf(i) + 10);
    if (!a || !b || p <= 0) return null;
    const ex = cx(b.masuk) + 22;
    const ey = cy(b.keluar) - 22;
    const color = LINE_HUES[i % LINE_HUES.length];
    const band = {
      x1: cx(a.masuk),
      y1: cy(a.keluar),
      x2: round(cx(a.masuk) + (ex - cx(a.masuk)) * p, 2),
      y2: round(cy(a.keluar) + (ey - cy(a.keluar)) * p, 2),
    };
    return (
      <g key={d}>
        <line {...band} stroke={color} {...BOARD_SCENE.band} />
        <circle cx={cx(a.masuk)} cy={cy(a.keluar)} {...BOARD_SCENE.origin} stroke={color} />
      </g>
    );
  });
  const boxDots = map(dots, ({ m, k }) => {
    const boxDotKey = `${m}-${k}`;
    return <circle key={boxDotKey} cx={cx(m)} cy={cy(k)} {...BOARD_SCENE.boxDot} />;
  });
  const differenceLabels = map(ORDER, (d, i) => {
    const color = LINE_HUES[i % LINE_HUES.length];
    const s = simplestOf(d);
    const shown = grow(frame, startOf(i) + 4, startOf(i) + 12);
    const list = `${pairText(s)}, ${pairText(slip(s.masuk + 1, s.keluar + 1))}, …`;
    const legendRowKey = `lg${d}`;
    const legendRowOpacity = round(shown, 2);
    const swatchY = 52 + i * 30;
    const listText = { y: 60 + i * 30, text: `${boxText(s)} = {${list}}` };
    const balanceText = { y: 60 + i * 30, text: `${t.saldoWord ?? ""} ${signed(d, true)}` } as const;
    return (
      <g key={legendRowKey} opacity={legendRowOpacity}>
        <rect {...BOARD_SCENE.swatch} y={swatchY} fill={color} />
        <Line {...BOARD_SCENE.listText} {...listText} />
        <Line {...BOARD_SCENE.balanceText} {...balanceText} />
      </g>
    );
  });
  const boardTitle = { text: t.boardTitle ?? "", opacity: grow(frame, 0, 8) } as const;
  const masukTextText = t.masukAxis ?? "";
  const keluarTextText = t.keluarAxis ?? "";
  const quotientTextText = t.quotient ?? "";
  return (
    <svg viewBox={INT_VIEW} style={FULL_SIZE}>
      <Line {...BOARD_SCENE.boardTitle} {...boardTitle} />
      {axisNumbers}
      <Line {...BOARD_SCENE.masukText} text={masukTextText} />
      <Line {...BOARD_SCENE.keluarText} text={keluarTextText} />
      {differenceBands}
      {boxDots}
      {differenceLabels}
      <Line {...BOARD_SCENE.quotientText} text={quotientTextText} opacity={quotient} />
    </svg>
  );
}
