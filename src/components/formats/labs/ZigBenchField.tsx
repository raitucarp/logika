"use client";

import React from "react";
import { flatMap, fromPairs, map, range, some, zip } from "lodash-es";
import type { Pan } from "./zig-math";
import { PICTURE_ROLE } from "./lab-looks";
import { zig } from "./ZigzagLabs.styles";
import { CELL, HEAD, key, cx, cy, ZIG_BENCH_FIELD, PanBox, FieldHead } from "./ZigBenchField-parts";

interface ZigBenchFieldProps {
  readonly walk: Pan[];
  readonly size: number;
  readonly pick: Pan;
  readonly rowAxis: string;
  readonly columnAxis: string;
  readonly onPick: (pan: Pan) => void;
}

const TAIL = 26;

/** The visible corner of the endless field: brine pans turn to white salt as they get a tally number; the rake's trail joins them. */
export function ZigBenchField({ walk, size, pick, rowAxis, columnAxis, onPick }: ZigBenchFieldProps) {
  const inView = ({ n, m }: Pan) => n < size && m < size;
  const numbers: Record<string, number> = fromPairs(map(walk, (p, k) => [key(p), k]));
  const last = walk.length > 0 ? key(walk[walk.length - 1]) : "";
  const legs = flatMap(zip(walk, walk.slice(1)), ([a, b]): [Pan, Pan][] => (a && b && inView(a) && inView(b) ? [[a, b]] : []));
  const width = HEAD + size * CELL + TAIL;
  const pans = flatMap(range(size), (n) => map(range(size), (m) => ({ n, m })));
  const runsRight = (n: number) => some(walk, (p) => p.n === n && p.m >= size);
  const runsDown = (m: number) => some(walk, (p) => p.m === m && p.n >= size);

  const fieldHeads = map(range(size), (i) => {
    const headNumbersKey = `h${i}`;
    return <FieldHead key={headNumbersKey} i={i} />;
  });
  const panBoxes = map(pans, (p) => <PanBox key={key(p)} numbers={numbers} p={p} last={last} pick={pick} onPick={onPick} />);
  const legLines = map(legs, ([a, b], i) => {
    const trailKey = `l${i}`;
    return <line key={trailKey} x1={cx(a.m)} y1={cy(a.n)} x2={cx(b.m)} y2={cy(b.n)} {...ZIG_BENCH_FIELD.trail} />;
  });
  const runArrows = map(range(size), (i) => {
    const rightArrowAt = { x: HEAD + size * CELL + TAIL / 2, y: cy(i) + 7 };
    const rightArrow = runsRight(i) ? <text {...rightArrowAt}>›</text> : null;
    const downArrowAtY = HEAD + size * CELL + TAIL / 2 + 6;
    const downArrow = runsDown(i) ? (
      <text x={cx(i)} y={downArrowAtY}>
        ⌄
      </text>
    ) : null;
    const onwardKey = `o${i}`;
    return (
      <g key={onwardKey} {...ZIG_BENCH_FIELD.onward}>
        {rightArrow}
        {downArrow}
      </g>
    );
  });
  const drawingViewBox = `0 0 ${width} ${width}`;
  const fieldBoard = { width: size * CELL + 8, height: size * CELL + 8 };
  return (
    <svg viewBox={drawingViewBox} className={zig.svg()} role={PICTURE_ROLE}>
      <rect {...ZIG_BENCH_FIELD.fieldBoard} {...fieldBoard} />
      <text {...ZIG_BENCH_FIELD.axisNames}>
        {rowAxis}↓ {columnAxis}→
      </text>
      {fieldHeads}
      {panBoxes}
      {legLines}
      {runArrows}
    </svg>
  );
}
