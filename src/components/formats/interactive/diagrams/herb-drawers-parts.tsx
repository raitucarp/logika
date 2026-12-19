import React from "react";
import { flatMap, map, range, round } from "lodash-es";
import { decode } from "@/components/formats/labs/pai-math";
import { INK, NO_OUTLINE, washOf } from "./inks";

export const WOOD = washOf(INK.gold, 16);

const SIZE = 5;

const CELL = 13;

const X0 = 10;

const Y0 = 12;

/** The drawer Bu Darmi names in the running example, ⟨1, 2⟩, and its four inner compartments. */
export const PICK = { n: 1, m: 2 };

export const COMPARTMENTS = 4;

export const cx = (m: number) => round(X0 + m * CELL + CELL / 2, 2);

export const cy = (n: number) => round(Y0 + n * CELL + CELL / 2, 2);

const cells = flatMap(range(SIZE), (n) => map(range(SIZE), (m) => ({ n, m })));

const NUM_LABEL = { textAnchor: "middle", fontWeight: "bold", stroke: NO_OUTLINE } as const;

export function Num({
  x,
  y,
  v,
  color = INK.soft,
  size = 4.6,
}: {
  readonly x: number;
  readonly y: number;
  readonly v: number | string;
  readonly color?: string;
  readonly size?: number;
}) {
  return (
    <text x={x} y={y} {...NUM_LABEL} fontSize={size} fill={color}>
      {v}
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

/** The teak carcass: an outer frame, shelves, and row (left) and column (top) numbers. */
export function Carcass() {
  const gridLines = map(range(1, SIZE), (i) => {
    const gridLinePath = `M${X0} ${Y0 + i * CELL} H${X0 + SIZE * CELL} M${X0 + i * CELL} ${Y0} V${Y0 + SIZE * CELL}`;
    return <path key={i} d={gridLinePath} {...CARCASS.gridLine} />;
  });
  const axisNumbers = map(range(SIZE), (i) => {
    const axisNumberKey = `a${i}`;
    const rowNumberY = cy(i) + 1.6;
    return (
      <g key={axisNumberKey}>
        <Num {...CARCASS.rowNumber} y={rowNumberY} v={i} />
        <Num x={cx(i)} {...CARCASS.columnNumber} v={i} />
      </g>
    );
  });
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

/** Drawer fronts with a pull each; `label` paints a number on a front, `tone` colours it. */
export function Drawers({
  label,
  tone,
}: {
  readonly label?: (n: number, m: number) => number | null;
  readonly tone?: (n: number, m: number) => string | null;
}) {
  const drawers = map(cells, ({ n, m }) => {
    const v = label?.(n, m) ?? null;
    const fill = tone?.(n, m) ?? "none";
    const fillOpacity = fill === "none" ? 0 : 0.55;
    const frontLabelY = cy(n) + 1.4;
    const drawerLabel = v !== null ? <Num x={cx(m)} y={frontLabelY} v={v} /> : null;
    const drawerKey = `${n}-${m}`;
    const front = { x: X0 + m * CELL + 1, y: Y0 + n * CELL + 1 };
    const pullPath = `M${cx(m) - 1.6} ${cy(n) + 3.6} H${cx(m) + 1.6}`;
    return (
      <g key={drawerKey}>
        <rect {...front} {...DRAWERS.front} fill={fill} fillOpacity={fillOpacity} />
        <path d={pullPath} {...DRAWERS.pull} />
        {drawerLabel}
      </g>
    );
  });
  return <>{drawers}</>;
}

const THREAD_STRAND = { stroke: INK.primary, strokeWidth: "1.2", strokeLinejoin: "round" } as const;

/** The red counting thread through the codes 0 … 14 (all five short diagonals). */
export function Thread() {
  const pts = map(range((SIZE * (SIZE + 1)) / 2), (c) => decode(c));
  const threadPath = map(pts, ({ n, m }, i) => `${i === 0 ? "M" : "L"}${cx(m)} ${cy(n) - 2}`).join(" ");
  return <path d={threadPath} {...THREAD_STRAND} />;
}
