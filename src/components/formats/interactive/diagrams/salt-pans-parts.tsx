import React from "react";
import { map, range } from "lodash-es";
import { triangle, walkOf } from "@/components/formats/labs/zig-math";
import { INK, NO_OUTLINE, washOf } from "./inks";

const BRINE = washOf(INK.secondary, 18);

export const SIDE = 5;

const CELL = 11;

const X0 = 22;

const Y0 = 18;

export const cx = (m: number) => X0 + m * CELL + CELL / 2;

export const cy = (n: number) => Y0 + n * CELL + CELL / 2;

export const ZIG = walkOf("zigzag", triangle(SIDE));

const FIELD = {
  pan: { width: CELL - 2, height: CELL - 2, rx: 1, fill: BRINE, stroke: NO_OUTLINE },
  rowDike: { stroke: INK.soft, strokeWidth: "1.1" },
  rowBeyond: { stroke: INK.soft, strokeWidth: "1", strokeDasharray: "1.5 1.5" },
  columnDike: { stroke: INK.soft, strokeWidth: "1.1" },
  columnBeyond: { stroke: INK.soft, strokeWidth: "1", strokeDasharray: "1.5 1.5" },
} as const;

/** The corner of the field: brine pans between dikes, the dikes running on past the edge (the field has no end). */
export function Field() {
  const end = X0 + SIDE * CELL;
  const foot = Y0 + SIDE * CELL;
  const pans = map(range(SIDE), (n) =>
    map(range(SIDE), (m) => {
      const panKey = `${n},${m}`;
      const pan = { x: X0 + m * CELL + 1, y: Y0 + n * CELL + 1 };
      return <rect key={panKey} {...pan} {...FIELD.pan} />;
    }),
  );
  const ridges = map(range(SIDE + 1), (i) => {
    const rowDikePath = `M${X0} ${Y0 + i * CELL} H${end}`;
    const rowBeyondPath = `M${end} ${Y0 + i * CELL} h7`;
    const columnDikePath = `M${X0 + i * CELL} ${Y0} V${foot}`;
    const columnBeyondPath = `M${X0 + i * CELL} ${foot} v6`;
    return (
      <g key={i}>
        <path d={rowDikePath} {...FIELD.rowDike} />
        <path d={rowBeyondPath} {...FIELD.rowBeyond} />
        <path d={columnDikePath} {...FIELD.columnDike} />
        <path d={columnBeyondPath} {...FIELD.columnBeyond} />
      </g>
    );
  });
  return (
    <>
      {pans}
      {ridges}
    </>
  );
}

const WINDMILL = {
  frame: { stroke: INK.soft, strokeWidth: "1.1" },
  tower: { d: "M98 40 L104 14 L110 40 M100 32 H108" },
  wind: { d: "M4 10 H116", strokeWidth: "2.2", stroke: INK.secondary, opacity: 0.5 },
} as const;

export function Windmill() {
  const sails = map([20, 110, 200, 290], (a) => {
    const sailPath = `M104 14 l${Math.round(Math.cos((a * Math.PI) / 180) * 9)} ${Math.round(Math.sin((a * Math.PI) / 180) * 9)}`;
    return <path key={a} d={sailPath} />;
  });
  return (
    <g {...WINDMILL.frame}>
      <path {...WINDMILL.tower} />
      {sails}
      <path {...WINDMILL.wind} />
    </g>
  );
}

const HEADS = {
  columnNumber: { y: Y0 - 3 },
  rowNumber: { x: X0 - 5 },
  numbers: { fontSize: "5", fill: INK.strong, stroke: NO_OUTLINE, textAnchor: "middle", fontWeight: "bold" },
} as const;

export function Heads() {
  const columnNumbers = map(range(SIDE), (i) => {
    const columnNumberKey = `c${i}`;
    return (
      <text key={columnNumberKey} x={cx(i)} {...HEADS.columnNumber}>
        {i}
      </text>
    );
  });
  const rowNumbers = map(range(SIDE), (i) => {
    const rowNumberKey = `r${i}`;
    const rowNumberY = cy(i) + 2;
    return (
      <text key={rowNumberKey} {...HEADS.rowNumber} y={rowNumberY}>
        {i}
      </text>
    );
  });
  return (
    <g {...HEADS.numbers}>
      {columnNumbers}
      {rowNumbers}
    </g>
  );
}

const ROW_ROPE = {
  cross: { stroke: INK.primary, strokeWidth: "1" },
  rope: { stroke: INK.primary, strokeWidth: "2" },
} as const;

export function RowRope() {
  const y = cy(0);
  const rowCrosses = map(range(1, SIDE), (n) => {
    const crossPath = `M${X0 - 9} ${cy(n) - 2} l3 3 m0 -3 l-3 3`;
    return <path key={n} d={crossPath} {...ROW_ROPE.cross} />;
  });
  const ropePath = `M${cx(0)} ${y} H${X0 + SIDE * CELL + 14}`;
  const ropeHeadPath = `M${X0 + SIDE * CELL + 14} ${y - 3} l5 3 l-5 3 Z`;
  return (
    <>
      <path d={ropePath} {...ROW_ROPE.rope} />
      <path d={ropeHeadPath} fill={INK.primary} stroke={NO_OUTLINE} />
      {rowCrosses}
    </>
  );
}
