"use client";

import React from "react";
import { map, range, round } from "lodash-es";
import { grow } from "./prop-scene-kit";
import { CellSvg, EQU_VIEW, HUE, signed } from "./equ-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const X0 = 150;
const STEP = 62;
const cellX = (i: number) => X0 + i * STEP;
/** Inaq Sinah's seating of guests 1, 2, 3, … on the two-way lane: 0, 1, −1, 2, −2, …. */
const lane = (n: number) => (n % 2 === 0 ? n / 2 : -(n - 1) / 2);

function Cord({ x1, y1, x2, y2, s, isGold = false }: { readonly x1: number; readonly y1: number; readonly x2: number; readonly y2: number; readonly s: number; readonly isGold?: boolean }) {
  if (s <= 0) return null;
  const cordColor = isGold ? HUE.gold : HUE.teal;
  return <line x1={x1} y1={y1 + 15} x2={round(x1 + (x2 - x1) * s, 2)} y2={round(y1 + 15 + (y2 - y1 - 30) * s, 2)} stroke={cordColor} strokeWidth="2.5" />;
}

/**
 * Babak 3: endless rows. Guest n takes even place 2n, so ℕ ≈ E although E is only part of ℕ; then guests
 * 1, 2, 3, … sit at 0, 1, −1, 2, −2, … on a lane running both ways, so ℤ⁺ ≈ ℤ.
 */
export function EndlessScene({ frame, t }: ActProps) {
  const first = grow(frame, 0, 6);
  const second = grow(frame, 50, 56);
  const naturalPairs = map(range(10), (n) => {
    const naturalTone = grow(frame, 10 + n * 4, 11 + n * 4) > 0 ? "teal" : "plain";
    return (
      <g key={n}>
        <Cord x1={cellX(n)} y1={62} x2={cellX(n)} y2={134} s={grow(frame, 6 + n * 4, 10 + n * 4)} />
        <CellSvg x={cellX(n)} y={62} v={String(n)} />
        <CellSvg x={cellX(n)} y={134} v={String(2 * n)} tone={naturalTone} />
      </g>
    );
  });
  const crossingCords = map(range(1, 10), (n) => {
    const s = grow(frame, 56 + n * 4, 60 + n * 4);
    return (
      <g key={n}>
        <Cord x1={cellX(n - 1)} y1={204} x2={cellX(lane(n) + 5)} y2={276} s={s} isGold />
        <CellSvg x={cellX(n - 1)} y={204} v={String(n)} />
      </g>
    );
  });
  const integerCells = map(range(-4, 5), (z) => {
    const turn = z > 0 ? 2 * z : 1 - 2 * z;
    const integerTone = grow(frame, 60 + turn * 4, 61 + turn * 4) > 0 ? "gold" : "plain";
    return (
      <CellSvg key={z} x={cellX(z + 5)} y={276} v={signed(z)} tone={integerTone} />
    );
  });
  return (
    <svg viewBox={EQU_VIEW} style={FULL_SIZE}>
      <g opacity={first}>
        <text x={40} y={68} fill={HUE.gold} fontSize="16" fontWeight="bold">{t.natCaption}</text>
        <text x={40} y={140} fill={HUE.gold} fontSize="16" fontWeight="bold">{t.evenCaption}</text>
        {naturalPairs}
        <text x={cellX(10)} y={68} fill={HUE.muted} fontSize="20">…</text>
        <text x={cellX(10)} y={140} fill={HUE.muted} fontSize="20">…</text>
        <text x={440} y={176} textAnchor="middle" fill={HUE.teal} fontSize="17" fontWeight="bold" opacity={grow(frame, 46, 52)}>{t.partLine}</text>
      </g>
      <g opacity={second}>
        <text x={40} y={210} fill={HUE.gold} fontSize="16" fontWeight="bold">{t.posCaption}</text>
        <text x={40} y={282} fill={HUE.gold} fontSize="16" fontWeight="bold">{t.intCaption}</text>
        {crossingCords}
        {integerCells}
        <text x={cellX(9)} y={210} fill={HUE.muted} fontSize="20">…</text>
        <text x={cellX(0) - 2} y={282} fill={HUE.muted} fontSize="20">…</text>
        <text x={cellX(9) + 30} y={282} fill={HUE.muted} fontSize="20">…</text>
        <text x={440} y={322} textAnchor="middle" fill={HUE.gold} fontSize="17" fontWeight="bold" opacity={grow(frame, 98, 104)}>{t.intLine}</text>
      </g>
    </svg>
  );
}
