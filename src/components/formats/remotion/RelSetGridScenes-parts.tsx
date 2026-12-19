"use client";

import React from "react";
import { flatMap, map, range, split, trim } from "lodash-es";
import { STAGE_INK } from "./stage-kit";

export const CORAL = STAGE_INK.coral;

export const TEAL = STAGE_INK.teal;

export const GOLD = STAGE_INK.gold;

const INK = STAGE_INK.cream;

export const CELL_W = 92;

const CELL_H = 54;

export const X0 = 170;

const Y0 = 58;

export const parseList = (raw: string | undefined) => (raw ? map(split(raw, ","), trim) : []);

export interface CellLook {
  readonly fill: string;
  readonly stroke: string;
  readonly opacity: number;
}

const PAIR_MATRIX = {
  columnHead: { y: Y0 - 16, textAnchor: "middle", fill: TEAL, fontSize: "19", fontWeight: "bold" },
  rowHead: { x: X0 - 22, textAnchor: "middle", fill: CORAL, fontSize: "19", fontWeight: "bold" },
  cellBox: { width: CELL_W - 8, height: CELL_H - 8, rx: "12", strokeWidth: "2" },
  pairText: { textAnchor: "middle", fill: INK, fontSize: "19" },
  cornerText: { x: X0 - 52, y: Y0 - 22, textAnchor: "middle", fill: GOLD, fontSize: "14", fontWeight: "bold" },
  moreRight: { y: Y0 + CELL_H / 2 + 7, fill: "rgba(246,240,228,0.55)", fontSize: "22" },
  moreDown: { x: X0 + CELL_W / 2, textAnchor: "middle", fill: "rgba(246,240,228,0.55)", fontSize: "22" },
  moreDiagonal: { fill: "rgba(246,240,228,0.55)", fontSize: "22" },
} as const;

interface AxisHeadsProps {
  readonly setA: string[];
}

/** The members of A along the top and down the side. */
function AxisHeads({ setA }: AxisHeadsProps) {
  const columnHeads = map(setA, (a, k) => {
    const headKey = `h-${a}`;
    const columnHeadX = X0 + k * CELL_W + CELL_W / 2;
    const rowHeadY = Y0 + k * CELL_H + CELL_H / 2 + 7;
    return (
      <g key={headKey}>
        <text x={columnHeadX} {...PAIR_MATRIX.columnHead}>
          {a}
        </text>
        <text {...PAIR_MATRIX.rowHead} y={rowHeadY}>
          {a}
        </text>
      </g>
    );
  });
  return <>{columnHeads}</>;
}

interface MatrixCellsProps {
  readonly look: (i: number, j: number) => CellLook;
  readonly setA: string[];
  readonly n: number;
}

/** One cell for every pair of A × A. */
function MatrixCells({ look, setA, n }: MatrixCellsProps) {
  const cells = flatMap(range(n), (i) => map(range(n), (j) => ({ i, j })));
  const matrixCells = map(cells, ({ i, j }) => {
    const l = look(i, j);
    const cellWeight = i === j ? "bold" : "normal";
    const cellKey = `${i}-${j}`;
    const cellBox = { x: X0 + j * CELL_W + 4, y: Y0 + i * CELL_H + 4 };
    const pairText = { x: X0 + j * CELL_W + CELL_W / 2, y: Y0 + i * CELL_H + CELL_H / 2 + 7 };
    return (
      <g key={cellKey} opacity={l.opacity}>
        <rect {...cellBox} {...PAIR_MATRIX.cellBox} fill={l.fill} stroke={l.stroke} />
        <text {...pairText} {...PAIR_MATRIX.pairText} fontWeight={cellWeight}>
          {`⟨${setA[i]}, ${setA[j]}⟩`}
        </text>
      </g>
    );
  });
  return <>{matrixCells}</>;
}

/** A × A as a matrix of pairs, with the "and so on" dots of ℕ² along the edges. */
export function PairMatrix({
  setA,
  corner,
  look,
}: {
  readonly setA: string[];
  readonly corner: string;
  readonly look: (i: number, j: number) => CellLook;
}) {
  const n = setA.length;

  const moreRightX = X0 + n * CELL_W + 18;
  const moreDownY = Y0 + n * CELL_H + 22;
  const moreDiagonal = { x: X0 + n * CELL_W + 18, y: Y0 + n * CELL_H + 22 };
  return (
    <g>
      <text {...PAIR_MATRIX.cornerText}>{corner}</text>
      <AxisHeads setA={setA} />
      <MatrixCells look={look} setA={setA} n={n} />
      <text x={moreRightX} {...PAIR_MATRIX.moreRight}>
        …
      </text>
      <text {...PAIR_MATRIX.moreDown} y={moreDownY}>
        ⋮
      </text>
      <text {...moreDiagonal} {...PAIR_MATRIX.moreDiagonal}>
        ⋱
      </text>
    </g>
  );
}
