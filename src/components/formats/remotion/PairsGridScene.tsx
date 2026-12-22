"use client";

import { flatMap, map, split, trim } from "lodash-es";
import { FULL_SIZE, type ActionProps, STAGE_INK } from "./stage-kit";
import type { ColumnTagsProps, RenderPairCellInput, RowTagsProps } from "./pairs-grid-scene-types";
import * as Drawing from "@/components/ui/Drawing";

const CORAL = STAGE_INK.coral;
const TEAL = STAGE_INK.teal;
const GOLD = STAGE_INK.gold;

const parseList = (raw: string | undefined) => (raw ? map(split(raw, ","), trim) : []);

const PAIRS_GRID_SCENE = {
  columnPatch: { height: "36", rx: "12", fill: TEAL },
  columnText: { textAnchor: "middle", fill: "#fff", fontSize: "20", fontWeight: "bold" },
  rowPatch: { width: "90", rx: "12", fill: CORAL },
  rowText: { textAnchor: "middle", fill: "#fff", fontSize: "20", fontWeight: "bold" },
  cellBox: { rx: "14", strokeWidth: "2" },
  pairText: { textAnchor: "middle", fill: "#F6F0E4", fontSize: "22", fontWeight: "bold" },
  canvas: { viewBox: "0 0 860 330", style: FULL_SIZE },
  cornerText: { textAnchor: "middle", fill: GOLD, fontSize: "16", fontWeight: "bold" },
  counterPlate: {
    x: "-150",
    y: "-26",
    width: "300",
    height: "44",
    rx: "22",
    fill: "rgba(15,23,42,0.7)",
    stroke: "rgba(235,193,99,0.5)",
  },
  counterText: { y: "4", textAnchor: "middle", fill: GOLD, fontSize: "20", fontWeight: "bold" },
} as const;

/** The members of B along the top. */
function ColumnTags({ secondSet, x0, cellWidth, y0 }: ColumnTagsProps) {
  const renderColumnTag = (y: string, index: number) => {
    const columnTagKey = `c-${y}`;
    const columnPatch = { x: x0 + index * cellWidth + 8, y: y0 - 50, width: cellWidth - 16 };
    const columnText = { x: x0 + index * cellWidth + cellWidth / 2, y: y0 - 25 };
    return (
      <g key={columnTagKey}>
        <rect {...columnPatch} {...PAIRS_GRID_SCENE.columnPatch} />
        <text {...columnText} {...PAIRS_GRID_SCENE.columnText}>
          {y}
        </text>
      </g>
    );
  };
  const columnTags = map(secondSet, renderColumnTag);
  return <>{columnTags}</>;
}

/** The members of A down the side. */
function RowTags({ firstSet, x0, y0, cellHeight, labels }: RowTagsProps) {
  const renderRowTag = (x: string, index: number) => {
    const rowTagKey = `r-${x}`;
    const rowPatch = { x: x0 - 110, y: y0 + index * cellHeight + 8, height: cellHeight - 16 };
    const rowText = { x: x0 - 65, y: y0 + index * cellHeight + cellHeight / 2 + 7 };
    return (
      <g key={rowTagKey}>
        <rect {...rowPatch} {...PAIRS_GRID_SCENE.rowPatch} />
        <text {...rowText} {...PAIRS_GRID_SCENE.rowText}>
          {`${labels.rowPrefix ?? ""}${x}`}
        </text>
      </g>
    );
  };
  const rowTags = map(firstSet, renderRowTag);
  return <>{rowTags}</>;
}

/** Babak 2: the grid A × B fills cell by cell, one row B_x per member x of A. */
export function PairsGridScene({ frame, labels }: ActionProps) {
  const firstSet = parseList(labels.setA);
  const secondSet = parseList(labels.setB);
  const cellWidth = 150;
  const cellHeight = 70;
  const x0 = 430 - (secondSet.length * cellWidth) / 2 + 40;
  const y0 = 92;
  const revealed = Math.max(0, Math.floor((frame - 14) / 11));
  const createCell = (x: string, index: number) => {
    const describeProductCell = (y: string, otherIndex: number) => ({
      x,
      y,
      row: index,
      column: otherIndex,
      index: index * secondSet.length + otherIndex,
    });
    return map(secondSet, describeProductCell);
  };
  const cells = flatMap(firstSet, createCell);
  const total = cells.length;
  const shown = Math.min(total, revealed);
  const renderPairCell = ({ index, x, y, column, row }: RenderPairCellInput) => {
    const isOn = index < shown;
    const cellOpacity = isOn ? 1 : 0.18;
    const cellFill = isOn ? "rgba(235,193,99,0.2)" : "rgba(255,255,255,0.03)";
    const cellStroke = isOn ? GOLD : "rgba(255,255,255,0.2)";
    const cellKey = `${x}-${y}`;
    const cellBox = {
      x: x0 + column * cellWidth + 6,
      y: y0 + row * cellHeight + 6,
      width: cellWidth - 12,
      height: cellHeight - 12,
    };
    const pairText = { x: x0 + column * cellWidth + cellWidth / 2, y: y0 + row * cellHeight + cellHeight / 2 + 8 };
    return (
      <Drawing.Group key={cellKey} opacity={cellOpacity}>
        <Drawing.Rectangle {...cellBox} {...PAIRS_GRID_SCENE.cellBox} fill={cellFill} stroke={cellStroke} />
        <Drawing.Text {...pairText} {...PAIRS_GRID_SCENE.pairText}>
          {`⟨${x}, ${y}⟩`}
        </Drawing.Text>
      </Drawing.Group>
    );
  };

  const pairCells = map(cells, renderPairCell);
  const cornerText = { x: x0 - 66, y: y0 - 22 };
  const counterTransform = `translate(430, ${y0 + firstSet.length * cellHeight + 46})`;
  return (
    <Drawing.Canvas {...PAIRS_GRID_SCENE.canvas}>
      <Drawing.Text {...cornerText} {...PAIRS_GRID_SCENE.cornerText}>
        {labels.cornerLabel}
      </Drawing.Text>
      <ColumnTags secondSet={secondSet} x0={x0} cellWidth={cellWidth} y0={y0} />
      <RowTags firstSet={firstSet} x0={x0} y0={y0} cellHeight={cellHeight} labels={labels} />
      {pairCells}
      <Drawing.Group transform={counterTransform}>
        <Drawing.Rectangle {...PAIRS_GRID_SCENE.counterPlate} />
        <Drawing.Text
          {...PAIRS_GRID_SCENE.counterText}
        >{`${labels.countPrefix ?? ""} ${firstSet.length} · ${secondSet.length} = ${shown}`}</Drawing.Text>
      </Drawing.Group>
    </Drawing.Canvas>
  );
}
