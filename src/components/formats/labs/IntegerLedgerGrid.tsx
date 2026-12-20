"use client";

import React from "react";
import { flatMap, map, range, some } from "lodash-es";
import { sameBox, slip } from "./integer-math";
import { integer } from "./IntegersLabs.styles";
import { type IntegerLedgerGridProps, CELL, PAD, PICK_FILL, ClassLine } from "./IntegerLedgerGrid-parts";
import { INTEGER_LEDGER_GRID, CellDot } from "./IntegerLedgerCell";
import type { IntegerSlip } from "@/data/schema/integers-lab";

interface AxisLabelProps {
  readonly size: number;
  readonly y: (keluar: number) => number;
  readonly number: number;
  readonly x: (masuk: number) => number;
}

/** The number of one column and one row. */
function AxisLabel({ size, y, number, x }: AxisLabelProps) {
  const columnNumberY = PAD.top + size * CELL + 22;
  const rowNumberY = y(number) + 6;
  return (
    <g {...INTEGER_LEDGER_GRID.axisNumbers}>
      <text x={x(number)} y={columnNumberY}>
        {number}
      </text>
      <text {...INTEGER_LEDGER_GRID.rowNumber} y={rowNumberY}>
        {number}
      </text>
    </g>
  );
}

const renderArrowHead = (fill: string, index: number) => {
  const headId = `intMore${index}`;
  return (
    <marker key={index} id={headId} {...INTEGER_LEDGER_GRID.head}>
      <path {...INTEGER_LEDGER_GRID.headTip} fill={fill} />
    </marker>
  );
};

/**
 * Juragan Haris's ledger board: the quarter-plane ℕ² of slips ⟨masuk, keluar⟩, masuk running right and keluar
 * running up from 0. A box (equivalence class) is a diagonal line: it starts at its simplest slip on an axis and
 * runs up and to the right for ever, so the window cuts it off and an arrow shows it going on.
 */
export function IntegerLedgerGrid({
  size,
  picks,
  names,
  hovered,
  axisMasuk,
  axisKeluar,
  moreMark,
  onPick,
  onHover,
}: IntegerLedgerGridProps) {
  const x = (masuk: number) => PAD.left + masuk * CELL + CELL / 2;
  const y = (keluar: number) => PAD.top + (size - 1 - keluar) * CELL + CELL / 2;
  const width = PAD.left + size * CELL + PAD.right;
  const height = PAD.top + size * CELL + PAD.bottom;
  const createCell = (index: number) => {
    const createLedgerSlip = (otherIndex: number) => slip(otherIndex, index);
    return map(range(size), createLedgerSlip);
  };
  const cells = flatMap(range(size), createCell);
  const sharesHoveredBox = (pick: IntegerSlip) => hovered !== null && sameBox(pick, hovered);
  const shouldShowHover = hovered !== null && !some(picks, sharesHoveredBox);

  const arrowHeads = map(PICK_FILL, renderArrowHead);
  const renderAxisLabel = (index: number) => {
    const axisNumbersKey = `ax${index}`;
    return <AxisLabel key={axisNumbersKey} size={size} y={y} number={index} x={x} />;
  };
  const axisLabels = map(range(size), renderAxisLabel);
  const hoverLine =
    shouldShowHover && hovered ? (
      <ClassLine slip={hovered} size={size} {...INTEGER_LEDGER_GRID.hoveredClass} x={x} y={y} more={moreMark} />
    ) : null;
  const renderPick = (pick: IntegerSlip, index: number) => {
    const pickedClassKey = `line${index}`;
    return <ClassLine key={pickedClassKey} slip={pick} size={size} pickIndex={index} x={x} y={y} more={moreMark} />;
  };
  const pickLines = map(picks, renderPick);
  const renderCellDot = (cell: IntegerSlip) => {
    const cellKey = `${cell.masuk}-${cell.keluar}`;
    return (
      <CellDot key={cellKey} picks={picks} slip={cell} onPick={onPick} onHover={onHover} y={y} x={x} names={names} />
    );
  };
  const cellDots = map(cells, renderCellDot);
  const drawing = { viewBox: `0 0 ${width} ${height}`, "aria-label": `${axisMasuk} · ${axisKeluar}` };
  const columnAxisY = height - 8;
  const rowAxis = { y: PAD.top + (size * CELL) / 2, transform: `rotate(-90 16 ${PAD.top + (size * CELL) / 2})` };
  return (
    <div className={integer.board()}>
      <svg {...drawing} {...INTEGER_LEDGER_GRID.drawing}>
        <defs>{arrowHeads}</defs>
        <rect {...INTEGER_LEDGER_GRID.frame} width={size * CELL} height={size * CELL} />
        {axisLabels}
        <text x={PAD.left + size * CELL} y={columnAxisY} {...INTEGER_LEDGER_GRID.columnAxis}>
          {axisMasuk}
        </text>
        <text {...INTEGER_LEDGER_GRID.rowAxis} {...rowAxis}>
          {axisKeluar}
        </text>
        {hoverLine}
        {pickLines}
        {cellDots}
      </svg>
    </div>
  );
}
