"use client";

import React from "react";
import { flatMap, head, last, map, range, round } from "lodash-es";
import { grow } from "./prop-scene-kit";
import { HUE, INT_VIEW, LINE_HUES, Line } from "./int-scene-kit";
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

/**
 * Babak 2: the quarter-plane ℕ² of slips. One box after another lights up as a diagonal line that runs on past
 * the board's edge; the legend names each box by its simplest slip, and at the end ℤ = ℕ²/∼ is the set of boxes.
 */
export function BoardScene({ frame, t }: ActProps) {
  const dots = flatMap(range(SIZE), (k) => map(range(SIZE), (m) => ({ m, k })));
  const quotient = grow(frame, 80, 92);
  const axisNumbers = map(range(SIZE), (n) => (
    <g key={`ax${n}`}>
      <Line x={cx(n)} y={ORIGIN.y + 28} text={String(n)} size={14} color={HUE.muted} />
      <Line x={ORIGIN.x - 24} y={cy(n) + 5} text={String(n)} size={14} color={HUE.muted} />
    </g>
  ));
  const differenceBands = map(ORDER, (d, i) => {
    const members = boxInWindow(simplestOf(d), SIZE);
    const a = head(members);
    const b = last(members);
    const p = grow(frame, startOf(i), startOf(i) + 10);
    if (!a || !b || p <= 0) return null;
    const ex = cx(b.masuk) + 22;
    const ey = cy(b.keluar) - 22;
    const color = LINE_HUES[i % LINE_HUES.length];
    return (
      <g key={d}>
        <line x1={cx(a.masuk)} y1={cy(a.keluar)} x2={round(cx(a.masuk) + (ex - cx(a.masuk)) * p, 2)} y2={round(cy(a.keluar) + (ey - cy(a.keluar)) * p, 2)} stroke={color} strokeWidth="5" strokeLinecap="round" opacity={0.85} />
        <circle cx={cx(a.masuk)} cy={cy(a.keluar)} r={11} fill="none" stroke={color} strokeWidth="2.5" />
      </g>
    );
  });
  const boxDots = map(dots, ({ m, k }) => <circle key={`${m}-${k}`} cx={cx(m)} cy={cy(k)} r={5} fill={HUE.ink} opacity={0.85} />);
  const differenceLabels = map(ORDER, (d, i) => {
    const color = LINE_HUES[i % LINE_HUES.length];
    const s = simplestOf(d);
    const shown = grow(frame, startOf(i) + 4, startOf(i) + 12);
    const list = `${pairText(s)}, ${pairText(slip(s.masuk + 1, s.keluar + 1))}, …`;
    return (
      <g key={`lg${d}`} opacity={round(shown, 2)}>
        <rect x={400} y={52 + i * 30} width={22} height={6} rx={3} fill={color} />
        <Line x={432} y={60 + i * 30} anchor="start" text={`${boxText(s)} = {${list}}`} size={16} />
        <Line x={850} y={60 + i * 30} anchor="end" text={`${t.saldoWord ?? ""} ${signed(d, true)}`} size={15} color={HUE.muted} />
      </g>
    );
  });
  return (
    <svg viewBox={INT_VIEW} style={FULL_SIZE}>
      <Line x={ORIGIN.x + ((SIZE - 1) * CELL) / 2} y={26} text={t.boardTitle ?? ""} size={17} opacity={grow(frame, 0, 8)} />
      {axisNumbers}
      <Line x={cx(SIZE - 1) + 30} y={ORIGIN.y + 28} anchor="start" text={t.masukAxis ?? ""} size={14} color={HUE.in} />
      <Line x={ORIGIN.x - 40} y={cy(SIZE - 1) - 22} anchor="start" text={t.keluarAxis ?? ""} size={14} color={HUE.out} />
      {differenceBands}
      {boxDots}
      {differenceLabels}
      <Line x={625} y={300} text={t.quotient ?? ""} size={26} color={HUE.gold} opacity={quotient} />
    </svg>
  );
}
