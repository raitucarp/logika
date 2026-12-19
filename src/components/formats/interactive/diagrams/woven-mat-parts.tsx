import React from "react";
import { flatMap, map, range } from "lodash-es";
import { INK, NO_OUTLINE, washOf } from "./inks";

/** The same four threads (members of A) run along both axes. */
const THREADS = [INK.primary, INK.gold, INK.secondary, INK.soft];

const CELLS = flatMap(range(4), (i) => map(range(4), (j) => ({ i, j })));

export type CellFill = (i: number, j: number) => string;

export const diagonalFill: CellFill = (i, j) => (i === j ? INK.gold : washOf(INK.gold, 10));

const MAT_CELL = { rx: "1.6", stroke: INK.border, strokeWidth: "0.8" } as const;

/** A 4 × 4 mat at (x, y) with cells of size `c`; rows are first coordinates, columns second. */
export function Mat({ x, y, c, fill }: { readonly x: number; readonly y: number; readonly c: number; readonly fill: CellFill }) {
  const matCells = map(CELLS, ({ i, j }) => {
    const cellKey = `${i}-${j}`;
    const cell = { x: x + j * c, y: y + i * c, width: c - 1.6, height: c - 1.6 };
    return <rect key={cellKey} {...cell} {...MAT_CELL} fill={fill(i, j)} />;
  });
  return <>{matCells}</>;
}

const HEADS = {
  rowHead: { r: "2.6", stroke: NO_OUTLINE },
  columnHead: { r: "2.6", stroke: NO_OUTLINE },
} as const;

export function Heads({ x, y, c }: { readonly x: number; readonly y: number; readonly c: number }) {
  const headDots = map(THREADS, (color, k) => {
    const rowHead = { cx: x - 6, cy: y + k * c + c / 2 - 0.8 };
    const columnHead = { cx: x + k * c + c / 2 - 0.8, cy: y - 6 };
    return (
      <React.Fragment key={k}>
        <circle {...rowHead} {...HEADS.rowHead} fill={color} />
        <circle {...columnHead} {...HEADS.columnHead} fill={color} />
      </React.Fragment>
    );
  });
  return <>{headDots}</>;
}

export const plain: CellFill = () => washOf(INK.gold, 12);

const THREAD_BEAMS = {
  rowThread: { strokeWidth: "2", strokeDasharray: "5 3" },
  columnThread: { strokeWidth: "2", strokeDasharray: "5 3" },
  sideBeam: { x: "14", y: "10", width: "8", height: "64", rx: "3", fill: washOf(INK.gold, 25), stroke: INK.gold },
  topBeam: { x: "30", y: "8", width: "80", height: "8", rx: "3", fill: washOf(INK.gold, 25), stroke: INK.gold },
} as const;

/** Step 1 · two thread beams carrying the same four colours: the set A on both axes, A × A. */
export function ThreadBeams() {
  const threadBeams = map(THREADS, (color, k) => {
    const rowThreadPath = `M22 ${24 + k * 13} H104`;
    const columnThreadPath = `M${44 + k * 18} 16 V78`;
    return (
      <React.Fragment key={k}>
        <path d={rowThreadPath} stroke={color} {...THREAD_BEAMS.rowThread} />
        <path d={columnThreadPath} stroke={color} {...THREAD_BEAMS.columnThread} />
      </React.Fragment>
    );
  });
  return (
    <>
      <rect {...THREAD_BEAMS.sideBeam} />
      <rect {...THREAD_BEAMS.topBeam} />
      {threadBeams}
    </>
  );
}

const PLAIN_MAT = {
  heads: { x: 40, y: 14, c: 16 },
  mat: { x: 40, y: 14, c: 16, fill: plain },
} as const;

/** Step 2 · the plain mat: sixteen cells, one for every pair ⟨x, y⟩ in A². */
export function PlainMat() {
  return (
    <>
      <Heads {...PLAIN_MAT.heads} />
      <Mat {...PLAIN_MAT.mat} />
    </>
  );
}
