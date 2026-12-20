import React from "react";
import { flatMap, map, range, round } from "lodash-es";
import { decode } from "@/components/formats/labs/pairing-math";
import { INK, NO_OUTLINE, washOf } from "./inks";
import type { PairingDrawer } from "@/data/schema/pairing-lab";

interface RenderDrawerInput {
  row: number;
  column: number;
}

export const WOOD = washOf(INK.gold, 16);

const SIZE = 5;

const CELL = 13;

const X0 = 10;

const Y0 = 12;

/** The drawer Bu Darmi names in the running example, ⟨1, 2⟩, and its four inner compartments. */
export const PICK = { first: 1, second: 2 };

export const COMPARTMENTS = 4;

export const centerX = (column: number) => round(X0 + column * CELL + CELL / 2, 2);

export const centerY = (row: number) => round(Y0 + row * CELL + CELL / 2, 2);

const createCell = (index: number) => {
  const createDrawerCell = (otherIndex: number) => ({ row: index, column: otherIndex });
  return map(range(SIZE), createDrawerCell);
};

const cells = flatMap(range(SIZE), createCell);

const NUMBER_LABEL = { textAnchor: "middle", fontWeight: "bold", stroke: NO_OUTLINE } as const;

interface NumberProps {
  readonly x: number;
  readonly y: number;
  readonly content: number | string;
  readonly color?: string;
  readonly size?: number;
}

export function Number({ x, y, content, color = INK.soft, size = 4.6 }: NumberProps) {
  return (
    <text x={x} y={y} {...NUMBER_LABEL} fontSize={size} fill={color}>
      {content}
    </text>
  );
}

const CARCASS = {
  gridLine: { stroke: INK.soft, strokeWidth: "0.6", opacity: 0.6 },
  rowNumber: { x: X0 - 5, size: 4 },
  columnNumber: { y: Y0 - 4, size: 4 },
  frame: {
    x: X0 - 2,
    y: Y0 - 2,
    width: SIZE * CELL + 4,
    height: SIZE * CELL + 4,
    rx: 1.5,
    fill: WOOD,
    stroke: INK.soft,
    strokeWidth: "1.6",
  },
} as const;

const renderGridLine = (index: number) => {
  const gridLinePath = `M${X0} ${Y0 + index * CELL} H${X0 + SIZE * CELL} M${X0 + index * CELL} ${Y0} V${Y0 + SIZE * CELL}`;
  return <path key={index} d={gridLinePath} {...CARCASS.gridLine} />;
};
const renderAxisNumber = (index: number) => {
  const axisNumberKey = `a${index}`;
  const rowNumberY = centerY(index) + 1.6;
  return (
    <g key={axisNumberKey}>
      <Number {...CARCASS.rowNumber} y={rowNumberY} content={index} />
      <Number x={centerX(index)} {...CARCASS.columnNumber} content={index} />
    </g>
  );
};

/** The teak carcass: an outer frame, shelves, and row (left) and column (top) numbers. */
export function Carcass() {
  const gridLines = map(range(1, SIZE), renderGridLine);
  const axisNumbers = map(range(SIZE), renderAxisNumber);
  return (
    <>
      <rect {...CARCASS.frame} />
      {gridLines}
      {axisNumbers}
    </>
  );
}

const DRAWERS = {
  front: { width: CELL - 2, height: CELL - 2, rx: 1, stroke: INK.soft, strokeWidth: "0.9" },
  pull: { stroke: INK.soft, strokeWidth: "0.9" },
} as const;

interface DrawersProps {
  readonly label?: (row: number, column: number) => number | null;
  readonly tone?: (row: number, column: number) => string | null;
}

/** Drawer fronts with a pull each; `label` paints a number on a front, `tone` colours it. */
export function Drawers({ label, tone }: DrawersProps) {
  const renderDrawer = ({ row, column }: RenderDrawerInput) => {
    const frontNumber = label?.(row, column) ?? null;
    const fill = tone?.(row, column) ?? "none";
    const fillOpacity = fill === "none" ? 0 : 0.55;
    const frontLabelY = centerY(row) + 1.4;
    const drawerLabel =
      frontNumber !== null ? <Number x={centerX(column)} y={frontLabelY} content={frontNumber} /> : null;
    const drawerKey = `${row}-${column}`;
    const front = { x: X0 + column * CELL + 1, y: Y0 + row * CELL + 1 };
    const pullPath = `M${centerX(column) - 1.6} ${centerY(row) + 3.6} H${centerX(column) + 1.6}`;
    return (
      <g key={drawerKey}>
        <rect {...front} {...DRAWERS.front} fill={fill} fillOpacity={fillOpacity} />
        <path d={pullPath} {...DRAWERS.pull} />
        {drawerLabel}
      </g>
    );
  };
  const drawers = map(cells, renderDrawer);
  return <>{drawers}</>;
}

const THREAD_STRAND = { stroke: INK.primary, strokeWidth: "1.2", strokeLinejoin: "round" } as const;

const createPoint = (index: number) => decode(index);
const drawThreadSegment = ({ first, second }: PairingDrawer, index: number) =>
  `${index === 0 ? "M" : "L"}${centerX(second)} ${centerY(first) - 2}`;

/** The red counting thread through the codes 0 … 14 (all five short diagonals). */
export function Thread() {
  const points = map(range((SIZE * (SIZE + 1)) / 2), createPoint);
  const threadPath = map(points, drawThreadSegment).join(" ");
  return <path d={threadPath} {...THREAD_STRAND} />;
}
