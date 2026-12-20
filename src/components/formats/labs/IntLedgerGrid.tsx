"use client";

import React from "react";
import { flatMap, map, range, some } from "lodash-es";
import { sameBox, slip } from "./int-math";
import { int } from "./IntegersLabs.styles";
import { type IntLedgerGridProps, CELL, PAD, PICK_FILL, ClassLine } from "./IntLedgerGrid-parts";
import { INT_LEDGER_GRID, CellDot } from "./IntLedgerCell";

interface AxisLabelProps {
  readonly size: number;
  readonly y: (k: number) => number;
  readonly n: number;
  readonly x: (m: number) => number;
}

/** The number of one column and one row. */
function AxisLabel({ size, y, n, x }: AxisLabelProps) {
  const columnNumberY = PAD.t + size * CELL + 22;
  const rowNumberY = y(n) + 6;
  return (
    <g {...INT_LEDGER_GRID.axisNumbers}>
      <text x={x(n)} y={columnNumberY}>
        {n}
      </text>
      <text {...INT_LEDGER_GRID.rowNumber} y={rowNumberY}>
        {n}
      </text>
    </g>
  );
}

/**
 * Juragan Haris's ledger board: the quarter-plane ℕ² of slips ⟨masuk, keluar⟩, masuk running right and keluar
 * running up from 0. A box (equivalence class) is a diagonal line: it starts at its simplest slip on an axis and
 * runs up and to the right for ever, so the window cuts it off and an arrow shows it going on.
 */
export function IntLedgerGrid({ size, picks, names, hovered, axisMasuk, axisKeluar, moreMark, onPick, onHover }: IntLedgerGridProps) {
  const x = (m: number) => PAD.l + m * CELL + CELL / 2;
  const y = (k: number) => PAD.t + (size - 1 - k) * CELL + CELL / 2;
  const w = PAD.l + size * CELL + PAD.r;
  const h = PAD.t + size * CELL + PAD.b;
  const cells = flatMap(range(size), (k) => map(range(size), (m) => slip(m, k)));
  const shouldShowHover = hovered !== null && !some(picks, (p) => sameBox(p, hovered));

  const arrowHeads = map(PICK_FILL, (fill, i) => {
    const headId = `intMore${i}`;
    return (
      <marker key={i} id={headId} {...INT_LEDGER_GRID.head}>
        <path {...INT_LEDGER_GRID.headTip} fill={fill} />
      </marker>
    );
  });
  const axisLabels = map(range(size), (n) => {
    const axisNumbersKey = `ax${n}`;
    return <AxisLabel key={axisNumbersKey} size={size} y={y} n={n} x={x} />;
  });
  const hoverLine =
    shouldShowHover && hovered ? <ClassLine s={hovered} size={size} {...INT_LEDGER_GRID.hoveredClass} x={x} y={y} more={moreMark} /> : null;
  const pickLines = map(picks, (p, i) => {
    const pickedClassKey = `line${i}`;
    return <ClassLine key={pickedClassKey} s={p} size={size} i={i} x={x} y={y} more={moreMark} />;
  });
  const cellDots = map(cells, (c) => {
    const cellKey = `${c.masuk}-${c.keluar}`;
    return <CellDot key={cellKey} picks={picks} c={c} onPick={onPick} onHover={onHover} y={y} x={x} names={names} />;
  });
  const drawing = { viewBox: `0 0 ${w} ${h}`, "aria-label": `${axisMasuk} · ${axisKeluar}` };
  const columnAxisY = h - 8;
  const rowAxis = { y: PAD.t + (size * CELL) / 2, transform: `rotate(-90 16 ${PAD.t + (size * CELL) / 2})` };
  return (
    <div className={int.board()}>
      <svg {...drawing} {...INT_LEDGER_GRID.drawing}>
        <defs>{arrowHeads}</defs>
        <rect {...INT_LEDGER_GRID.frame} width={size * CELL} height={size * CELL} />
        {axisLabels}
        <text x={PAD.l + size * CELL} y={columnAxisY} {...INT_LEDGER_GRID.columnAxis}>
          {axisMasuk}
        </text>
        <text {...INT_LEDGER_GRID.rowAxis} {...rowAxis}>
          {axisKeluar}
        </text>
        {hoverLine}
        {pickLines}
        {cellDots}
      </svg>
    </div>
  );
}
