"use client";

import React from "react";
import { map, range, round } from "lodash-es";
import { grow } from "./prop-scene-kit";
import { CellSvg, EQU_VIEW, HUE, signed, type EquSceneProps } from "./equ-scene-kit";

const X0 = 150;
const STEP = 62;
const cellX = (i: number) => X0 + i * STEP;
/** Inaq Sinah's seating of guests 1, 2, 3, … on the two-way lane: 0, 1, −1, 2, −2, …. */
const lane = (n: number) => (n % 2 === 0 ? n / 2 : -(n - 1) / 2);

function Cord({ x1, y1, x2, y2, s, gold = false }: { x1: number; y1: number; x2: number; y2: number; s: number; gold?: boolean }) {
  if (s <= 0) return null;
  return <line x1={x1} y1={y1 + 15} x2={round(x1 + (x2 - x1) * s, 2)} y2={round(y1 + 15 + (y2 - y1 - 30) * s, 2)} stroke={gold ? HUE.gold : HUE.teal} strokeWidth="2.5" />;
}

/**
 * Babak 3: endless rows. Guest n takes even place 2n, so ℕ ≈ E although E is only part of ℕ; then guests
 * 1, 2, 3, … sit at 0, 1, −1, 2, −2, … on a lane running both ways, so ℤ⁺ ≈ ℤ.
 */
export function EndlessScene({ frame, t }: EquSceneProps) {
  const first = grow(frame, 0, 6);
  const second = grow(frame, 50, 56);
  return (
    <svg viewBox={EQU_VIEW} style={{ width: "100%", height: "100%" }}>
      <g opacity={first}>
        <text x={40} y={68} fill={HUE.gold} fontSize="16" fontWeight="bold">{t.natCaption}</text>
        <text x={40} y={140} fill={HUE.gold} fontSize="16" fontWeight="bold">{t.evenCaption}</text>
        {map(range(10), (n) => (
          <g key={n}>
            <Cord x1={cellX(n)} y1={62} x2={cellX(n)} y2={134} s={grow(frame, 6 + n * 4, 10 + n * 4)} />
            <CellSvg x={cellX(n)} y={62} v={String(n)} />
            <CellSvg x={cellX(n)} y={134} v={String(2 * n)} tone={grow(frame, 10 + n * 4, 11 + n * 4) > 0 ? "teal" : "plain"} />
          </g>
        ))}
        <text x={cellX(10)} y={68} fill={HUE.muted} fontSize="20">…</text>
        <text x={cellX(10)} y={140} fill={HUE.muted} fontSize="20">…</text>
        <text x={440} y={176} textAnchor="middle" fill={HUE.teal} fontSize="17" fontWeight="bold" opacity={grow(frame, 46, 52)}>{t.partLine}</text>
      </g>
      <g opacity={second}>
        <text x={40} y={210} fill={HUE.gold} fontSize="16" fontWeight="bold">{t.posCaption}</text>
        <text x={40} y={282} fill={HUE.gold} fontSize="16" fontWeight="bold">{t.intCaption}</text>
        {map(range(1, 10), (n) => {
          const s = grow(frame, 56 + n * 4, 60 + n * 4);
          return (
            <g key={n}>
              <Cord x1={cellX(n - 1)} y1={204} x2={cellX(lane(n) + 5)} y2={276} s={s} gold />
              <CellSvg x={cellX(n - 1)} y={204} v={String(n)} />
            </g>
          );
        })}
        {map(range(-4, 5), (z) => (
          <CellSvg key={z} x={cellX(z + 5)} y={276} v={signed(z)} tone={grow(frame, 60 + (z > 0 ? 2 * z : 1 - 2 * z) * 4, 61 + (z > 0 ? 2 * z : 1 - 2 * z) * 4) > 0 ? "gold" : "plain"} />
        ))}
        <text x={cellX(9)} y={210} fill={HUE.muted} fontSize="20">…</text>
        <text x={cellX(0) - 2} y={282} fill={HUE.muted} fontSize="20">…</text>
        <text x={cellX(9) + 30} y={282} fill={HUE.muted} fontSize="20">…</text>
        <text x={440} y={322} textAnchor="middle" fill={HUE.gold} fontSize="17" fontWeight="bold" opacity={grow(frame, 98, 104)}>{t.intLine}</text>
      </g>
    </svg>
  );
}
