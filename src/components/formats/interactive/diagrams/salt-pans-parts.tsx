import React from "react";
import { map, range } from "lodash-es";
import { triangle, walkOf } from "@/components/formats/labs/zig-math";
import { INK, NO_OUTLINE, washOf } from "./inks";

const BRINE = washOf(INK.secondary, 18);

export const SIDE = 5;

const CELL = 11;

const X0 = 22;

const Y0 = 18;

export const centerX = (column: number) => X0 + column * CELL + CELL / 2;

export const centerY = (row: number) => Y0 + row * CELL + CELL / 2;

export const ZIG = walkOf("zigzag", triangle(SIDE));

const FIELD = {
  pan: { width: CELL - 2, height: CELL - 2, rx: 1, fill: BRINE, stroke: NO_OUTLINE },
  rowDike: { stroke: INK.soft, strokeWidth: "1.1" },
  rowBeyond: { stroke: INK.soft, strokeWidth: "1", strokeDasharray: "1.5 1.5" },
  columnDike: { stroke: INK.soft, strokeWidth: "1.1" },
  columnBeyond: { stroke: INK.soft, strokeWidth: "1", strokeDasharray: "1.5 1.5" },
} as const;

const createPan = (index: number) => {
  const renderOtherIndex = (otherIndex: number) => {
    const panKey = `${index},${otherIndex}`;
    const pan = { x: X0 + otherIndex * CELL + 1, y: Y0 + index * CELL + 1 };
    return <rect key={panKey} {...pan} {...FIELD.pan} />;
  };
  return map(range(SIDE), renderOtherIndex);
};

/** The corner of the field: brine pans between dikes, the dikes running on past the edge (the field has no end). */
export function Field() {
  const end = X0 + SIDE * CELL;
  const foot = Y0 + SIDE * CELL;
  const pans = map(range(SIDE), createPan);
  const renderRidge = (index: number) => {
    const rowDikePath = `M${X0} ${Y0 + index * CELL} H${end}`;
    const rowBeyondPath = `M${end} ${Y0 + index * CELL} h7`;
    const columnDikePath = `M${X0 + index * CELL} ${Y0} V${foot}`;
    const columnBeyondPath = `M${X0 + index * CELL} ${foot} v6`;
    return (
      <g key={index}>
        <path d={rowDikePath} {...FIELD.rowDike} />
        <path d={rowBeyondPath} {...FIELD.rowBeyond} />
        <path d={columnDikePath} {...FIELD.columnDike} />
        <path d={columnBeyondPath} {...FIELD.columnBeyond} />
      </g>
    );
  };
  const ridges = map(range(SIDE + 1), renderRidge);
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

const renderSail = (degrees: number) => {
  const sailPath = `M104 14 l${Math.round(Math.cos((degrees * Math.PI) / 180) * 9)} ${Math.round(Math.sin((degrees * Math.PI) / 180) * 9)}`;
  return <path key={degrees} d={sailPath} />;
};

export function Windmill() {
  const sails = map([20, 110, 200, 290], renderSail);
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

const renderColumnNumber = (index: number) => {
  const columnNumberKey = `c${index}`;
  return (
    <text key={columnNumberKey} x={centerX(index)} {...HEADS.columnNumber}>
      {index}
    </text>
  );
};
const renderRowNumber = (index: number) => {
  const rowNumberKey = `r${index}`;
  const rowNumberY = centerY(index) + 2;
  return (
    <text key={rowNumberKey} {...HEADS.rowNumber} y={rowNumberY}>
      {index}
    </text>
  );
};

export function Heads() {
  const columnNumbers = map(range(SIDE), renderColumnNumber);
  const rowNumbers = map(range(SIDE), renderRowNumber);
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

const renderRowCross = (index: number) => {
  const crossPath = `M${X0 - 9} ${centerY(index) - 2} l3 3 m0 -3 l-3 3`;
  return <path key={index} d={crossPath} {...ROW_ROPE.cross} />;
};

export function RowRope() {
  const y = centerY(0);
  const rowCrosses = map(range(1, SIDE), renderRowCross);
  const ropePath = `M${centerX(0)} ${y} H${X0 + SIDE * CELL + 14}`;
  const ropeHeadPath = `M${X0 + SIDE * CELL + 14} ${y - 3} l5 3 l-5 3 Z`;
  return (
    <>
      <path d={ropePath} {...ROW_ROPE.rope} />
      <path d={ropeHeadPath} fill={INK.primary} stroke={NO_OUTLINE} />
      {rowCrosses}
    </>
  );
}
