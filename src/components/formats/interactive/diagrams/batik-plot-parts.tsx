import React from "react";
import { includes, map, range } from "lodash-es";
import { INK, NO_OUTLINE, washOf } from "./inks";

const CLOTH = washOf(INK.gold, 10);

/** Nila, soga, mengkudu: the three dye jars, first row lowest. */
export const DYES = ["#2d3a8c", "#8a5a2b", "#a8322b"];

/** A cell of the sheet: its column, then its row. */
type Cell = readonly [number, number];

/** Babah Liong's order f(j) = n, f(b) = m, f(h) = m, f(k) = n as row indices (n lowest). */
export const VALUES = [0, 2, 2, 0];

export const graph: Cell[] = map(VALUES, (j, i): Cell => [i, j]);

/** Laras's practice cloth L: column k twice, column h bare. */
export const PRACTICE: Cell[] = [
  [0, 0],
  [1, 2],
  [3, 0],
  [3, 1],
];

interface SheetProps {
  readonly x: number;
  readonly y: number;
  readonly cell: number;
  readonly cols?: number;
  readonly dots?: readonly Cell[];
  readonly bad?: readonly number[];
}

const SHEET = {
  columnLine: { stroke: INK.soft, strokeWidth: "0.5", opacity: 0.6 },
  rowLine: { stroke: INK.soft, strokeWidth: "0.5", opacity: 0.6 },
  badMark: { stroke: INK.primary, strokeWidth: "3" },
  mori: { rx: 1.5, fill: CLOTH, stroke: INK.soft, strokeWidth: "1.4" },
} as const;

/** A sheet of mori with charcoal lines (cols × 3 rows, first row at the bottom); dots are wax. */
export function Sheet({ x, y, cell, cols = 4, dots = [], bad = [] }: SheetProps) {
  const cx = (i: number) => x + i * cell + cell / 2;
  const cy = (j: number) => y + 3 * cell - j * cell - cell / 2;
  const columnLines = map(range(1, cols), (k) => {
    const columnLineKey = `v${k}`;
    const columnLinePath = `M${x + k * cell} ${y} V${y + 3 * cell}`;
    return <path key={columnLineKey} d={columnLinePath} {...SHEET.columnLine} />;
  });
  const rowLines = map(range(1, 3), (k) => {
    const rowLineKey = `h${k}`;
    const rowLinePath = `M${x} ${y + k * cell} H${x + cols * cell}`;
    return <path key={rowLineKey} d={rowLinePath} {...SHEET.rowLine} />;
  });
  const waxDots = map(dots, ([i, j]) => {
    const dotFill = includes(bad, i) ? INK.primary : INK.secondary;
    const waxDotKey = `${i}-${j}`;
    const waxDotRadius = cell * 0.28;
    return <circle key={waxDotKey} cx={cx(i)} cy={cy(j)} r={waxDotRadius} fill={dotFill} stroke={NO_OUTLINE} />;
  });
  const badColumnMarks = map(bad, (i) => {
    const badMarkKey = `b${i}`;
    const badMarkPath = `M${cx(i) - cell * 0.3} ${y + 3 * cell + 6} H${cx(i) + cell * 0.3}`;
    return <path key={badMarkKey} d={badMarkPath} {...SHEET.badMark} />;
  });
  const mori = { x: x - 2, y: y - 2, width: cols * cell + 4, height: 3 * cell + 4 };
  return (
    <g>
      <rect {...mori} {...SHEET.mori} />
      {columnLines}
      {rowLines}
      {waxDots}
      {badColumnMarks}
    </g>
  );
}

const PEMIDANGAN = {
  frame: { d: "M30 78 V12 M90 78 V12 M26 12 H94", stroke: INK.soft, strokeWidth: "2.4" },
  feet: { d: "M24 78 H36 M84 78 H96", stroke: INK.soft, strokeWidth: "2.4" },
  sheet: { x: 36, y: 18, cell: 12 },
} as const;

export function Pemidangan({ dots = [] }: { readonly dots?: readonly Cell[] }) {
  return (
    <>
      <path {...PEMIDANGAN.frame} />
      <path {...PEMIDANGAN.feet} />
      <Sheet {...PEMIDANGAN.sheet} dots={dots} />
    </>
  );
}

const WAXED = {
  pot: { d: "M100 66 H112 L110 74 H102 Z", stroke: INK.soft, strokeWidth: "1.6" },
  handle: { d: "M99 52 L108 42", stroke: INK.soft, strokeWidth: "1.6" },
  flame: { cx: 98, cy: 54, r: 2.6, fill: INK.gold, stroke: NO_OUTLINE },
} as const;

export function Waxed() {
  return (
    <>
      <Pemidangan dots={graph} />
      <path {...WAXED.pot} />
      <path {...WAXED.handle} />
      <circle {...WAXED.flame} />
    </>
  );
}
