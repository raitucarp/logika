import React from "react";
import { flatMap, map, range } from "lodash-es";
import { INK, NO_OUTLINE, washOf } from "./inks";

interface RenderMaterialCellInput {
  row: number;
  column: number;
}

type Color = "var(--accent-primary)" | "var(--accent-secondary)" | "var(--accent-gold)" | "var(--ink-secondary)";

/** The same four threads (members of A) run along both axes. */
const THREADS = [INK.primary, INK.gold, INK.secondary, INK.soft];

const createCell = (index: number) => {
  const createWovenCell = (otherIndex: number) => ({ row: index, column: otherIndex });
  return map(range(4), createWovenCell);
};

const CELLS = flatMap(range(4), createCell);

export type CellFill = (index: number, innerIndex: number) => string;

export const diagonalFill: CellFill = (index, innerIndex) => (index === innerIndex ? INK.gold : washOf(INK.gold, 10));

const MATERIAL_CELL = { rx: "1.6", stroke: INK.border, strokeWidth: "0.8" } as const;

interface MaterialProps {
  readonly x: number;
  readonly y: number;
  readonly cellSize: number;
  readonly fill: CellFill;
}

/** A 4 × 4 mat at (x, y) with cells of size `c`; rows are first coordinates, columns second. */
export function Material({ x, y, cellSize, fill }: MaterialProps) {
  const renderMaterialCell = ({ row, column }: RenderMaterialCellInput) => {
    const cellKey = `${row}-${column}`;
    const cell = { x: x + column * cellSize, y: y + row * cellSize, width: cellSize - 1.6, height: cellSize - 1.6 };
    return <rect key={cellKey} {...cell} {...MATERIAL_CELL} fill={fill(row, column)} />;
  };
  const materialCells = map(CELLS, renderMaterialCell);
  return <>{materialCells}</>;
}

const HEADS = {
  rowHead: { r: "2.6", stroke: NO_OUTLINE },
  columnHead: { r: "2.6", stroke: NO_OUTLINE },
} as const;

interface HeadsProps {
  readonly x: number;
  readonly y: number;
  readonly cellSize: number;
}

export function Heads({ x, y, cellSize }: HeadsProps) {
  const renderHeadDot = (color: Color, index: number) => {
    const rowHead = { cx: x - 6, cy: y + index * cellSize + cellSize / 2 - 0.8 };
    const columnHead = { cx: x + index * cellSize + cellSize / 2 - 0.8, cy: y - 6 };
    return (
      <React.Fragment key={index}>
        <circle {...rowHead} {...HEADS.rowHead} fill={color} />
        <circle {...columnHead} {...HEADS.columnHead} fill={color} />
      </React.Fragment>
    );
  };
  const headDots = map(THREADS, renderHeadDot);
  return <>{headDots}</>;
}

export const plain: CellFill = () => washOf(INK.gold, 12);

const THREAD_BEAMS = {
  rowThread: { strokeWidth: "2", strokeDasharray: "5 3" },
  columnThread: { strokeWidth: "2", strokeDasharray: "5 3" },
  sideBeam: { x: "14", y: "10", width: "8", height: "64", rx: "3", fill: washOf(INK.gold, 25), stroke: INK.gold },
  topBeam: { x: "30", y: "8", width: "80", height: "8", rx: "3", fill: washOf(INK.gold, 25), stroke: INK.gold },
} as const;

const renderThreadBeam = (color: Color, index: number) => {
  const rowThreadPath = `M22 ${24 + index * 13} H104`;
  const columnThreadPath = `M${44 + index * 18} 16 V78`;
  return (
    <React.Fragment key={index}>
      <path d={rowThreadPath} stroke={color} {...THREAD_BEAMS.rowThread} />
      <path d={columnThreadPath} stroke={color} {...THREAD_BEAMS.columnThread} />
    </React.Fragment>
  );
};

/** Step 1 · two thread beams carrying the same four colours: the set A on both axes, A × A. */
export function ThreadBeams() {
  const threadBeams = map(THREADS, renderThreadBeam);
  return (
    <>
      <rect {...THREAD_BEAMS.sideBeam} />
      <rect {...THREAD_BEAMS.topBeam} />
      {threadBeams}
    </>
  );
}

const PLAIN_MATERIAL = {
  heads: { x: 40, y: 14, cellSize: 16 },
  material: { x: 40, y: 14, cellSize: 16, fill: plain },
} as const;

/** Step 2 · the plain mat: sixteen cells, one for every pair ⟨x, y⟩ in A². */
export function PlainMaterial() {
  return (
    <>
      <Heads {...PLAIN_MATERIAL.heads} />
      <Material {...PLAIN_MATERIAL.material} />
    </>
  );
}
