"use client";

import React from "react";
import { flatMap, fromPairs, map, range, some, zip } from "lodash-es";
import type { Pan } from "./zig-math";
import { PICTURE_ROLE } from "./lab-looks";
import { zig } from "./ZigzagLabs.styles";
import { CELL, HEAD, key, centerX, centerY, ZIG_BENCH_FIELD, PanBox, FieldHead } from "./ZigBenchField-parts";

interface RenderPanBoxInput {
  row: number;
  column: number;
}

interface ZigBenchFieldProps {
  readonly walk: Pan[];
  readonly size: number;
  readonly pick: Pan;
  readonly rowAxis: string;
  readonly columnAxis: string;
  readonly onPick: (pan: Pan) => void;
}

const TAIL = 26;

const renderFieldHead = (index: number) => {
  const headNumbersKey = `h${index}`;
  return <FieldHead key={headNumbersKey} index={index} />;
};

/** The visible corner of the endless field: brine pans turn to white salt as they get a tally number; the rake's trail joins them. */
export function ZigBenchField({ walk, size, pick, rowAxis, columnAxis, onPick }: ZigBenchFieldProps) {
  const inView = ({ row, column }: Pan) => row < size && column < size;
  const createNumber = (pan: Pan, index: number): [string, number] => [key(pan), index];
  const numbers: Record<string, number> = fromPairs(map(walk, createNumber));
  const last = walk.length > 0 ? key(walk[walk.length - 1]) : "";
  const createLeg = ([first, second]: [Pan | undefined, Pan | undefined]): [Pan, Pan][] =>
    first && second && inView(first) && inView(second) ? [[first, second]] : [];
  const legs = flatMap(zip(walk, walk.slice(1)), createLeg);
  const width = HEAD + size * CELL + TAIL;
  const createPan = (index: number) => {
    const createFieldCell = (otherIndex: number) => ({ row: index, column: otherIndex });
    return map(range(size), createFieldCell);
  };
  const pans = flatMap(range(size), createPan);
  const runsRight = (row: number) => {
    const isRowAndColumnAboveSize = (pan: Pan) => pan.row === row && pan.column >= size;
    return some(walk, isRowAndColumnAboveSize);
  };
  const runsDown = (column: number) => {
    const isColumnAndRowAboveSize = (pan: Pan) => pan.column === column && pan.row >= size;
    return some(walk, isColumnAndRowAboveSize);
  };

  const fieldHeads = map(range(size), renderFieldHead);
  const renderPanBox = (pan: RenderPanBoxInput) => (
    <PanBox key={key(pan)} numbers={numbers} pan={pan} last={last} pick={pick} onPick={onPick} />
  );
  const panBoxes = map(pans, renderPanBox);
  const renderLegLine = ([firstPan, secondPan]: [Pan, Pan], index: number) => {
    const trailKey = `l${index}`;
    return (
      <line
        key={trailKey}
        x1={centerX(firstPan.column)}
        y1={centerY(firstPan.row)}
        x2={centerX(secondPan.column)}
        y2={centerY(secondPan.row)}
        {...ZIG_BENCH_FIELD.trail}
      />
    );
  };
  const legLines = map(legs, renderLegLine);
  const renderIndex = (index: number) => {
    const rightArrowAt = { x: HEAD + size * CELL + TAIL / 2, y: centerY(index) + 7 };
    const rightArrow = runsRight(index) ? <text {...rightArrowAt}>›</text> : null;
    const downArrowAtY = HEAD + size * CELL + TAIL / 2 + 6;
    const downArrow = runsDown(index) ? (
      <text x={centerX(index)} y={downArrowAtY}>
        ⌄
      </text>
    ) : null;
    const onwardKey = `o${index}`;
    return (
      <g key={onwardKey} {...ZIG_BENCH_FIELD.onward}>
        {rightArrow}
        {downArrow}
      </g>
    );
  };
  const runArrows = map(range(size), renderIndex);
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
