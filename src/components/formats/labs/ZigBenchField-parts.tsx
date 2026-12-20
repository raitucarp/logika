"use client";

import React from "react";
import { match } from "ts-pattern";
import type { Pan } from "./zig-math";
import { constant } from "lodash-es";

export const CELL = 48;

export const HEAD = 44;

export const key = ({ row, column }: Pan) => `${row},${column}`;

export const centerX = (column: number) => HEAD + column * CELL + CELL / 2;

export const centerY = (row: number) => HEAD + row * CELL + CELL / 2;

type PanTone = "last" | "salt" | "brine";

const fillOf = (tone: PanTone) =>
  match(tone)
    .with("last", constant("#fff7dc"))
    .with("salt", constant("#f7f4ec"))
    .with("brine", constant("#9fc3c9"))
    .exhaustive();

export const ZIG_BENCH_FIELD = {
  headNumbers: {
    fontSize: "18",
    fontWeight: "bold",
    textAnchor: "middle",
    fill: "#5b4632",
    className: "dark:fill-[#d8c3a5]",
  },
  columnNumber: { y: HEAD - 9 },
  rowNumber: { x: HEAD - 20 },
  panLabel: { textAnchor: "middle", fontSize: "18", fontWeight: "bold", fill: "#3b2f24" },
  pan: { className: "cursor-pointer" },
  panBox: { width: CELL - 6, height: CELL - 6, rx: "5" },
  trail: { stroke: "#e6a817", strokeWidth: "2.5", strokeLinecap: "round", opacity: 0.7, pointerEvents: "none" },
  onward: { fill: "#c0392b", fontSize: "20", fontWeight: "bold", textAnchor: "middle" },
  fieldBoard: { x: HEAD - 4, y: HEAD - 4, rx: "8", fill: "#8a6f55" },
  axisNames: { x: 2, y: 17, fontSize: "18", fontWeight: "bold", fill: "#5b4632", className: "dark:fill-[#d8c3a5]" },
} as const;

interface PanBoxProps {
  readonly numbers: Record<string, number>;
  readonly pan: { row: number; column: number };
  readonly last: string;
  readonly pick: Pan;
  readonly onPick: (pan: Pan) => void;
}

/** One pan (i, j), numbered once the walk has been there. */
export function PanBox({ numbers, pan, last, pick, onPick }: PanBoxProps) {
  const tallyNumber = numbers[key(pan)];
  const isNumbered = tallyNumber !== undefined;
  const tone = match({ isLast: key(pan) === last, isNumbered })
    .returnType<PanTone>()
    .with({ isLast: true }, constant("last"))
    .with({ isNumbered: true }, constant("salt"))
    .otherwise(constant("brine"));
  const isPicked = pan.row === pick.row && pan.column === pick.column;
  const pickThisPan = () => onPick(pan);
  const panStroke = match({ isPicked, tone })
    .with({ isPicked: true }, constant("#1f8f8a"))
    .with({ tone: "last" }, constant("#e6a817"))
    .otherwise(constant("#6d5640"));
  const panStrokeWidth = isPicked || tone === "last" ? 3.5 : 1;
  const panLabelY = centerY(pan.row) + 6;
  const panNumber = isNumbered ? (
    <text x={centerX(pan.column)} y={panLabelY} {...ZIG_BENCH_FIELD.panLabel}>
      {tallyNumber}
    </text>
  ) : null;
  const panBox = { x: HEAD + pan.column * CELL + 3, y: HEAD + pan.row * CELL + 3 };
  return (
    <g onClick={pickThisPan} {...ZIG_BENCH_FIELD.pan}>
      <rect
        {...panBox}
        {...ZIG_BENCH_FIELD.panBox}
        fill={fillOf(tone)}
        stroke={panStroke}
        strokeWidth={panStrokeWidth}
      />
      {panNumber}
    </g>
  );
}

interface FieldHeadProps {
  readonly index: number;
}

/** The number of one column and one row. */
export function FieldHead({ index }: FieldHeadProps) {
  const rowNumberY = centerY(index) + 6;
  return (
    <g {...ZIG_BENCH_FIELD.headNumbers}>
      <text x={centerX(index)} {...ZIG_BENCH_FIELD.columnNumber}>
        {index}
      </text>
      <text {...ZIG_BENCH_FIELD.rowNumber} y={rowNumberY}>
        {index}
      </text>
    </g>
  );
}
