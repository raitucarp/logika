"use client";

import React from "react";
import { constant, flatMap, map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { PairingDrawer } from "@/data/schema/pairing-lab";
import { HUE, type DrawerTone, type DrawerCell, centreOf } from "./pairing-scene-kit-parts";

const fillOf = (tone: DrawerTone) =>
  match(tone)
    .with("lit", constant("#CFE6DF"))
    .with("gold", constant(HUE.gold))
    .with("teal", constant(HUE.teal))
    .with("warn", constant("#F6C9BD"))
    .with("aisle", constant("#ECD3A3"))
    .otherwise(constant(HUE.front));

interface CabinetSvgProps {
  readonly x: number;
  readonly y: number;
  readonly cell: number;
  readonly size: number;
  readonly cellOf: (drawer: PairingDrawer) => DrawerCell;
  readonly rowsCaption?: string;
  readonly columnsCaption?: string;
}

const CABINET_SVG = {
  rowsText: { fill: HUE.muted, fontSize: "13" },
  columnsText: { textAnchor: "end", fill: HUE.muted, fontSize: "13" },
  rowNumber: { textAnchor: "middle", fill: HUE.ink, fontSize: "15", fontWeight: "bold" },
  columnNumber: { textAnchor: "middle", fill: HUE.ink, fontSize: "15", fontWeight: "bold" },
  drawerText: { textAnchor: "middle", fill: HUE.dark, fontSize: "17", fontWeight: "bold" },
  face: { rx: "5", stroke: HUE.edge, strokeWidth: "2" },
  handle: { width: 12, height: 3, rx: "1.5", fill: "#8A6420", opacity: 0.7 },
  cabinet: { rx: "10", fill: HUE.wood },
} as const;

interface EdgeNumbersProps {
  readonly size: number;
  readonly x: number;
  readonly y: number;
  readonly cell: number;
}

/** The numbers of the rows and the columns. */
function EdgeNumbers({ size, x, y, cell }: EdgeNumbersProps) {
  const renderEdgeNumber = (index: number) => {
    const axisMarkKey = `ax${index}`;
    const rowNumber = { x: x - 22, y: y + index * cell + cell / 2 + 5 };
    const columnNumber = { x: x + index * cell + cell / 2, y: y - 14 };
    return (
      <g key={axisMarkKey}>
        <text {...rowNumber} {...CABINET_SVG.rowNumber}>
          {index}
        </text>
        <text {...columnNumber} {...CABINET_SVG.columnNumber}>
          {index}
        </text>
      </g>
    );
  };
  const edgeNumbers = map(range(size), renderEdgeNumber);
  return <>{edgeNumbers}</>;
}

interface DrawersProps {
  readonly size: number;
  readonly cellOf: (drawer: PairingDrawer) => DrawerCell;
  readonly x: number;
  readonly y: number;
  readonly cell: number;
}

/** The drawers with their labels. */
function Drawers({ size, cellOf, x, y, cell }: DrawersProps) {
  const createDrawer = (index: number) => {
    const renderOtherIndex = (otherIndex: number) => {
      const otherCell = cellOf({ first: index, second: otherIndex });
      const { centerX, centerY } = centreOf(x, y, cell, { first: index, second: otherIndex });
      const drawerTextY = centerY + 5;
      const drawerLabel =
        otherCell.label !== null ? (
          <text x={centerX} y={drawerTextY} {...CABINET_SVG.drawerText}>
            {otherCell.label}
          </text>
        ) : null;
      const drawerKey = `${index}-${otherIndex}`;
      const face = { x: x + otherIndex * cell + 3, y: y + index * cell + 3, width: cell - 6, height: cell - 6 };
      const handle = { x: centerX - 6, y: centerY + cell * 0.22 };
      return (
        <g key={drawerKey}>
          <rect {...face} {...CABINET_SVG.face} fill={fillOf(otherCell.tone)} />
          <rect {...handle} {...CABINET_SVG.handle} />
          {drawerLabel}
        </g>
      );
    };
    return map(range(size), renderOtherIndex);
  };
  const drawers = flatMap(range(size), createDrawer);
  return <>{drawers}</>;
}

/** Engkong Liong's wall cabinet: a teak frame, row numbers on the left, column numbers on top, one drawer per pair. */
export function CabinetSvg({ x, y, cell, size, cellOf, rowsCaption, columnsCaption }: CabinetSvgProps) {
  const width = size * cell;
  const rowsText = { x: x - 30, y: y - 18 };
  const rowsHeading = rowsCaption ? (
    <text {...rowsText} {...CABINET_SVG.rowsText}>
      {rowsCaption}
    </text>
  ) : null;
  const columnsTextY = y - 18;
  const columnsHeading = columnsCaption ? (
    <text x={x + width} y={columnsTextY} {...CABINET_SVG.columnsText}>
      {columnsCaption}
    </text>
  ) : null;

  const cabinet = { x: x - 8, y: y - 8, width: width + 16, height: width + 16 };
  return (
    <g>
      <rect {...cabinet} {...CABINET_SVG.cabinet} />
      {rowsHeading}
      {columnsHeading}
      <EdgeNumbers size={size} x={x} y={y} cell={cell} />
      <Drawers size={size} cellOf={cellOf} x={x} y={y} cell={cell} />
    </g>
  );
}
