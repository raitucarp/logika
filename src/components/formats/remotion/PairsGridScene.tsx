"use client";

import React from "react";
import { flatMap, map, split, trim } from "lodash-es";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const CORAL = "#F06449";
const TEAL = "#49B6C6";
const GOLD = "#EBC163";

const parseList = (raw: string | undefined) => (raw ? map(split(raw, ","), trim) : []);

/** Babak 2: the grid A × B fills cell by cell, one row B_x per member x of A. */
export function PairsGridScene({ frame, t }: ActProps) {
  const setA = parseList(t.setA);
  const setB = parseList(t.setB);
  const cellW = 150;
  const cellH = 70;
  const x0 = 430 - (setB.length * cellW) / 2 + 40;
  const y0 = 92;
  const revealed = Math.max(0, Math.floor((frame - 14) / 11));
  const cells = flatMap(setA, (x, ri) => map(setB, (y, ci) => ({ x, y, ri, ci, idx: ri * setB.length + ci })));
  const total = cells.length;
  const shown = Math.min(total, revealed);

  const columnTags = setB.map((y, ci) => (
    <g key={`c-${y}`}>
      <rect x={x0 + ci * cellW + 8} y={y0 - 50} width={cellW - 16} height="36" rx="12" fill={TEAL} />
      <text x={x0 + ci * cellW + cellW / 2} y={y0 - 25} textAnchor="middle" fill="#fff" fontSize="20" fontWeight="bold">{y}</text>
    </g>
  ));
  const rowTags = setA.map((x, ri) => (
    <g key={`r-${x}`}>
      <rect x={x0 - 110} y={y0 + ri * cellH + 8} width="90" height={cellH - 16} rx="12" fill={CORAL} />
      <text x={x0 - 65} y={y0 + ri * cellH + cellH / 2 + 7} textAnchor="middle" fill="#fff" fontSize="20" fontWeight="bold">
        {`${t.rowPrefix ?? ""}${x}`}
      </text>
    </g>
  ));
  const pairCells = cells.map(({ idx, x, y, ci, ri }) => {
    const isOn = idx < shown;
    const cellOpacity = isOn ? 1 : 0.18;
    const cellFill = isOn ? "rgba(235,193,99,0.2)" : "rgba(255,255,255,0.03)";
    const cellStroke = isOn ? GOLD : "rgba(255,255,255,0.2)";
    return (
      <g key={`${x}-${y}`} opacity={cellOpacity}>
        <rect
          x={x0 + ci * cellW + 6}
          y={y0 + ri * cellH + 6}
          width={cellW - 12}
          height={cellH - 12}
          rx="14"
          fill={cellFill}
          stroke={cellStroke}
          strokeWidth="2"
        />
        <text x={x0 + ci * cellW + cellW / 2} y={y0 + ri * cellH + cellH / 2 + 8} textAnchor="middle" fill="#F6F0E4" fontSize="22" fontWeight="bold">
          {`⟨${x}, ${y}⟩`}
        </text>
      </g>
    );
  });
  return (
    <svg viewBox="0 0 860 330" style={FULL_SIZE}>
      <text x={x0 - 66} y={y0 - 22} textAnchor="middle" fill={GOLD} fontSize="16" fontWeight="bold">{t.cornerLabel}</text>
      {columnTags}
      {rowTags}
      {pairCells}
      <g transform={`translate(430, ${y0 + setA.length * cellH + 46})`}>
        <rect x="-150" y="-26" width="300" height="44" rx="22" fill="rgba(15,23,42,0.7)" stroke="rgba(235,193,99,0.5)" />
        <text y="4" textAnchor="middle" fill={GOLD} fontSize="20" fontWeight="bold">
          {`${t.countPrefix ?? ""} ${setA.length} · ${setB.length} = ${shown}`}
        </text>
      </g>
    </svg>
  );
}
