"use client";

import React from "react";
import { flatMap, map, range, split, trim } from "lodash-es";
import { STAGE_INK } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

interface RenderMatrixCellInput {
  row: number;
  column: number;
}

export const CORAL = STAGE_INK.coral;

export const TEAL = STAGE_INK.teal;

export const GOLD = STAGE_INK.gold;

const INK = STAGE_INK.cream;

export const CELL_WIDTH = 92;

const CELL_HEIGHT = 54;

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
  cellBox: { width: CELL_WIDTH - 8, height: CELL_HEIGHT - 8, rx: "12", strokeWidth: "2" },
  pairText: { textAnchor: "middle", fill: INK, fontSize: "19" },
  cornerText: { x: X0 - 52, y: Y0 - 22, textAnchor: "middle", fill: GOLD, fontSize: "14", fontWeight: "bold" },
  moreRight: { y: Y0 + CELL_HEIGHT / 2 + 7, fill: "rgba(246,240,228,0.55)", fontSize: "22" },
  moreDown: { x: X0 + CELL_WIDTH / 2, textAnchor: "middle", fill: "rgba(246,240,228,0.55)", fontSize: "22" },
  moreDiagonal: { fill: "rgba(246,240,228,0.55)", fontSize: "22" },
} as const;

interface AxisHeadsProps {
  readonly baseSet: string[];
}

const renderColumnHead = (member: string, index: number) => {
  const headKey = `h-${member}`;
  const columnHeadX = X0 + index * CELL_WIDTH + CELL_WIDTH / 2;
  const rowHeadY = Y0 + index * CELL_HEIGHT + CELL_HEIGHT / 2 + 7;
  return (
    <g key={headKey}>
      <text x={columnHeadX} {...PAIR_MATRIX.columnHead}>
        {member}
      </text>
      <text {...PAIR_MATRIX.rowHead} y={rowHeadY}>
        {member}
      </text>
    </g>
  );
};

/** The members of A along the top and down the side. */
function AxisHeads({ baseSet }: AxisHeadsProps) {
  const columnHeads = map(baseSet, renderColumnHead);
  return <>{columnHeads}</>;
}

interface MatrixCellsProps {
  readonly look: (index: number, innerIndex: number) => CellLook;
  readonly baseSet: string[];
  readonly memberCount: number;
}

/** One cell for every pair of A × A. */
function MatrixCells({ look, baseSet, memberCount }: MatrixCellsProps) {
  const createCell = (index: number) => {
    const describeMatrixPosition = (otherIndex: number) => ({ row: index, column: otherIndex });
    return map(range(memberCount), describeMatrixPosition);
  };
  const cells = flatMap(range(memberCount), createCell);
  const renderMatrixCell = ({ row, column }: RenderMatrixCellInput) => {
    const otherLook = look(row, column);
    const cellWeight = row === column ? "bold" : "normal";
    const cellKey = `${row}-${column}`;
    const cellBox = { x: X0 + column * CELL_WIDTH + 4, y: Y0 + row * CELL_HEIGHT + 4 };
    const pairText = { x: X0 + column * CELL_WIDTH + CELL_WIDTH / 2, y: Y0 + row * CELL_HEIGHT + CELL_HEIGHT / 2 + 7 };
    return (
      <g key={cellKey} opacity={otherLook.opacity}>
        <rect {...cellBox} {...PAIR_MATRIX.cellBox} fill={otherLook.fill} stroke={otherLook.stroke} />
        <text {...pairText} {...PAIR_MATRIX.pairText} fontWeight={cellWeight}>
          {`⟨${baseSet[row]}, ${baseSet[column]}⟩`}
        </text>
      </g>
    );
  };
  const matrixCells = map(cells, renderMatrixCell);
  return <>{matrixCells}</>;
}

interface PairMatrixProps {
  readonly baseSet: string[];
  readonly corner: string;
  readonly look: (index: number, innerIndex: number) => CellLook;
}

/** A × A as a matrix of pairs, with the "and so on" dots of ℕ² along the edges. */
export function PairMatrix({ baseSet, corner, look }: PairMatrixProps) {
  const length = baseSet.length;

  const moreRightX = X0 + length * CELL_WIDTH + 18;
  const moreDownY = Y0 + length * CELL_HEIGHT + 22;
  const moreDiagonal = { x: X0 + length * CELL_WIDTH + 18, y: Y0 + length * CELL_HEIGHT + 22 };
  return (
    <Drawing.Group>
      <Drawing.Text {...PAIR_MATRIX.cornerText}>{corner}</Drawing.Text>
      <AxisHeads baseSet={baseSet} />
      <MatrixCells look={look} baseSet={baseSet} memberCount={length} />
      <Drawing.Text x={moreRightX} {...PAIR_MATRIX.moreRight}>
        …
      </Drawing.Text>
      <Drawing.Text {...PAIR_MATRIX.moreDown} y={moreDownY}>
        ⋮
      </Drawing.Text>
      <Drawing.Text {...moreDiagonal} {...PAIR_MATRIX.moreDiagonal}>
        ⋱
      </Drawing.Text>
    </Drawing.Group>
  );
}
