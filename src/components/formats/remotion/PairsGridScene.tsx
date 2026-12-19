"use client";

import React from "react";
import { flatMap, map, split, trim } from "lodash-es";
import { FULL_SIZE, type ActProps, STAGE_INK, type StageLabels } from "./stage-kit";

const CORAL = STAGE_INK.coral;
const TEAL = STAGE_INK.teal;
const GOLD = STAGE_INK.gold;

const parseList = (raw: string | undefined) => (raw ? map(split(raw, ","), trim) : []);

const PAIRS_GRID_SCENE = {
  columnPatch: { height: "36", rx: "12", fill: TEAL },
  columnText: { textAnchor: "middle", fill: "#fff", fontSize: "20", fontWeight: "bold" },
  rowPatch: { width: "90", rx: "12", fill: CORAL },
  rowText: { textAnchor: "middle", fill: "#fff", fontSize: "20", fontWeight: "bold" },
  cellBox: { rx: "14", strokeWidth: "2" },
  pairText: { textAnchor: "middle", fill: "#F6F0E4", fontSize: "22", fontWeight: "bold" },
  canvas: { viewBox: "0 0 860 330", style: FULL_SIZE },
  cornerText: { textAnchor: "middle", fill: GOLD, fontSize: "16", fontWeight: "bold" },
  counterPlate: { x: "-150", y: "-26", width: "300", height: "44", rx: "22", fill: "rgba(15,23,42,0.7)", stroke: "rgba(235,193,99,0.5)" },
  counterText: { y: "4", textAnchor: "middle", fill: GOLD, fontSize: "20", fontWeight: "bold" },
} as const;

interface ColumnTagsProps {
  readonly setB: string[];
  readonly x0: number;
  readonly cellW: number;
  readonly y0: number;
}

/** The members of B along the top. */
function ColumnTags({ setB, x0, cellW, y0 }: ColumnTagsProps) {
  const columnTags = setB.map((y, ci) => {
    const columnTagKey = `c-${y}`;
    const columnPatch = { x: x0 + ci * cellW + 8, y: y0 - 50, width: cellW - 16 };
    const columnText = { x: x0 + ci * cellW + cellW / 2, y: y0 - 25 };
    return (
      <g key={columnTagKey}>
        <rect {...columnPatch} {...PAIRS_GRID_SCENE.columnPatch} />
        <text {...columnText} {...PAIRS_GRID_SCENE.columnText}>
          {y}
        </text>
      </g>
    );
  });
  return <>{columnTags}</>;
}

interface RowTagsProps {
  readonly setA: string[];
  readonly x0: number;
  readonly y0: number;
  readonly cellH: number;
  readonly t: StageLabels;
}

/** The members of A down the side. */
function RowTags({ setA, x0, y0, cellH, t }: RowTagsProps) {
  const rowTags = setA.map((x, ri) => {
    const rowTagKey = `r-${x}`;
    const rowPatch = { x: x0 - 110, y: y0 + ri * cellH + 8, height: cellH - 16 };
    const rowText = { x: x0 - 65, y: y0 + ri * cellH + cellH / 2 + 7 };
    return (
      <g key={rowTagKey}>
        <rect {...rowPatch} {...PAIRS_GRID_SCENE.rowPatch} />
        <text {...rowText} {...PAIRS_GRID_SCENE.rowText}>
          {`${t.rowPrefix ?? ""}${x}`}
        </text>
      </g>
    );
  });
  return <>{rowTags}</>;
}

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

  const pairCells = cells.map(({ idx, x, y, ci, ri }) => {
    const isOn = idx < shown;
    const cellOpacity = isOn ? 1 : 0.18;
    const cellFill = isOn ? "rgba(235,193,99,0.2)" : "rgba(255,255,255,0.03)";
    const cellStroke = isOn ? GOLD : "rgba(255,255,255,0.2)";
    const cellKey = `${x}-${y}`;
    const cellBox = { x: x0 + ci * cellW + 6, y: y0 + ri * cellH + 6, width: cellW - 12, height: cellH - 12 };
    const pairText = { x: x0 + ci * cellW + cellW / 2, y: y0 + ri * cellH + cellH / 2 + 8 };
    return (
      <g key={cellKey} opacity={cellOpacity}>
        <rect {...cellBox} {...PAIRS_GRID_SCENE.cellBox} fill={cellFill} stroke={cellStroke} />
        <text {...pairText} {...PAIRS_GRID_SCENE.pairText}>
          {`⟨${x}, ${y}⟩`}
        </text>
      </g>
    );
  });
  const cornerText = { x: x0 - 66, y: y0 - 22 };
  const counterTransform = `translate(430, ${y0 + setA.length * cellH + 46})`;
  return (
    <svg {...PAIRS_GRID_SCENE.canvas}>
      <text {...cornerText} {...PAIRS_GRID_SCENE.cornerText}>
        {t.cornerLabel}
      </text>
      <ColumnTags setB={setB} x0={x0} cellW={cellW} y0={y0} />
      <RowTags setA={setA} x0={x0} y0={y0} cellH={cellH} t={t} />
      {pairCells}
      <g transform={counterTransform}>
        <rect {...PAIRS_GRID_SCENE.counterPlate} />
        <text {...PAIRS_GRID_SCENE.counterText}>{`${t.countPrefix ?? ""} ${setA.length} · ${setB.length} = ${shown}`}</text>
      </g>
    </svg>
  );
}
