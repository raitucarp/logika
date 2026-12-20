"use client";

import React from "react";
import { match } from "ts-pattern";
import type { Pan } from "./zig-math";

export const CELL = 48;

export const HEAD = 44;

export const key = ({ n, m }: Pan) => `${n},${m}`;

export const cx = (m: number) => HEAD + m * CELL + CELL / 2;

export const cy = (n: number) => HEAD + n * CELL + CELL / 2;

type PanTone = "last" | "salt" | "brine";

const fillOf = (tone: PanTone) =>
  match(tone)
    .with("last", () => "#fff7dc")
    .with("salt", () => "#f7f4ec")
    .with("brine", () => "#9fc3c9")
    .exhaustive();

export const ZIG_BENCH_FIELD = {
  headNumbers: { fontSize: "18", fontWeight: "bold", textAnchor: "middle", fill: "#5b4632", className: "dark:fill-[#d8c3a5]" },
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
  readonly p: { n: number; m: number };
  readonly last: string;
  readonly pick: Pan;
  readonly onPick: (pan: Pan) => void;
}

/** One pan (i, j), numbered once the walk has been there. */
export function PanBox({ numbers, p, last, pick, onPick }: PanBoxProps) {
  const k = numbers[key(p)];
  const isNumbered = k !== undefined;
  const tone = match({ isLast: key(p) === last, isNumbered })
    .returnType<PanTone>()
    .with({ isLast: true }, () => "last")
    .with({ isNumbered: true }, () => "salt")
    .otherwise(() => "brine");
  const isPicked = p.n === pick.n && p.m === pick.m;
  const pickThisPan = () => onPick(p);
  const panStroke = match({ isPicked, tone })
    .with({ isPicked: true }, () => "#1f8f8a")
    .with({ tone: "last" }, () => "#e6a817")
    .otherwise(() => "#6d5640");
  const panStrokeWidth = isPicked || tone === "last" ? 3.5 : 1;
  const panLabelY = cy(p.n) + 6;
  const panNumber = isNumbered ? (
    <text x={cx(p.m)} y={panLabelY} {...ZIG_BENCH_FIELD.panLabel}>
      {k}
    </text>
  ) : null;
  const panBox = { x: HEAD + p.m * CELL + 3, y: HEAD + p.n * CELL + 3 };
  return (
    <g onClick={pickThisPan} {...ZIG_BENCH_FIELD.pan}>
      <rect {...panBox} {...ZIG_BENCH_FIELD.panBox} fill={fillOf(tone)} stroke={panStroke} strokeWidth={panStrokeWidth} />
      {panNumber}
    </g>
  );
}

interface FieldHeadProps {
  readonly i: number;
}

/** The number of one column and one row. */
export function FieldHead({ i }: FieldHeadProps) {
  const rowNumberY = cy(i) + 6;
  return (
    <g {...ZIG_BENCH_FIELD.headNumbers}>
      <text x={cx(i)} {...ZIG_BENCH_FIELD.columnNumber}>
        {i}
      </text>
      <text {...ZIG_BENCH_FIELD.rowNumber} y={rowNumberY}>
        {i}
      </text>
    </g>
  );
}
