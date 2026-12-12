"use client";

import React from "react";
import { interpolate } from "remotion";
import { map, split } from "lodash-es";

const CORAL = "#F06449";
const TEAL = "#49B6C6";
const GOLD = "#EBC163";
const TILE_COLORS = [CORAL, TEAL, GOLD];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Babak 3: the word "bac" is the triple ⟨b, a, c⟩ = ⟨⟨b, a⟩, c⟩; then A* is listed length by length. */
export function PairsWordsScene({
  frame,
  t,
  ladder,
}: {
  frame: number;
  t: Record<string, string>;
  ladder: string[];
}) {
  const letters = split(t.word ?? "", "");
  const inner = interpolate(frame, [18, 38], [0, 1], clamp);
  const outer = interpolate(frame, [44, 64], [0, 1], clamp);
  const rowsShown = Math.max(0, Math.floor((frame - 58) / 9));
  const tileX = (i: number) => 430 + (i - (letters.length - 1) / 2) * 92;

  return (
    <svg viewBox="0 0 860 330" style={{ width: "100%", height: "100%" }}>
      <text x="80" y="40" fill={GOLD} fontSize="16" fontWeight="bold">{t.wordTitle}</text>
      {map(letters, (ch, i) => (
        <g key={`${ch}-${i}`} transform={`translate(${tileX(i)}, 92)`}>
          <rect x="-34" y="-34" width="68" height="68" rx="16" fill={TILE_COLORS[i % TILE_COLORS.length]} />
          <text y="12" textAnchor="middle" fill="#fff" fontSize="36" fontWeight="bold">{ch}</text>
        </g>
      ))}
      {letters.length >= 2 && (
        <rect
          x={tileX(0) - 46}
          y="46"
          width={tileX(1) - tileX(0) + 92}
          height="92"
          rx="22"
          fill="none"
          stroke={CORAL}
          strokeWidth="3"
          opacity={inner}
        />
      )}
      {letters.length >= 3 && (
        <rect
          x={tileX(0) - 58}
          y="34"
          width={tileX(2) - tileX(0) + 116}
          height="116"
          rx="28"
          fill="none"
          stroke={GOLD}
          strokeWidth="3"
          opacity={outer}
        />
      )}
      <text x="430" y="182" textAnchor="middle" fill="#F6F0E4" fontSize="22" fontWeight="bold" opacity={outer}>
        {t.nestedReading}
      </text>

      {map(ladder, (row, i) => (
        <g key={row} opacity={i < rowsShown ? 1 : 0.12}>
          <text x="150" y={220 + i * 27} fill={GOLD} fontSize="15" fontWeight="bold">{`${t.lengthPrefix ?? ""} ${i}`}</text>
          <text x="270" y={220 + i * 27} fill="#F6F0E4" fontSize="17">{row}</text>
        </g>
      ))}
    </svg>
  );
}
