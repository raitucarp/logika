"use client";

import React from "react";
import { flatMap, map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { PaiDrawer } from "@/data/schema/pairing-lab";
import { HUE, type DrawerTone, type DrawerCell, centreOf } from "./pai-scene-kit-parts";

const fillOf = (tone: DrawerTone) =>
  match(tone)
    .with("lit", () => "#CFE6DF")
    .with("gold", () => HUE.gold)
    .with("teal", () => HUE.teal)
    .with("warn", () => "#F6C9BD")
    .with("aisle", () => "#ECD3A3")
    .otherwise(() => HUE.front);

interface CabinetSvgProps {
  readonly x: number;
  readonly y: number;
  readonly cell: number;
  readonly size: number;
  readonly cellOf: (p: PaiDrawer) => DrawerCell;
  readonly rowsCaption?: string;
  readonly colsCaption?: string;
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
  const edgeNumbers = map(range(size), (i) => {
    const axisMarkKey = `ax${i}`;
    const rowNumber = { x: x - 22, y: y + i * cell + cell / 2 + 5 };
    const columnNumber = { x: x + i * cell + cell / 2, y: y - 14 };
    return (
      <g key={axisMarkKey}>
        <text {...rowNumber} {...CABINET_SVG.rowNumber}>
          {i}
        </text>
        <text {...columnNumber} {...CABINET_SVG.columnNumber}>
          {i}
        </text>
      </g>
    );
  });
  return <>{edgeNumbers}</>;
}

interface DrawersProps {
  readonly size: number;
  readonly cellOf: (p: PaiDrawer) => DrawerCell;
  readonly x: number;
  readonly y: number;
  readonly cell: number;
}

/** The drawers with their labels. */
function Drawers({ size, cellOf, x, y, cell }: DrawersProps) {
  const drawers = flatMap(range(size), (n) =>
    map(range(size), (m) => {
      const c = cellOf({ n, m });
      const { cx, cy } = centreOf(x, y, cell, { n, m });
      const drawerTextY = cy + 5;
      const drawerLabel =
        c.label !== null ? (
          <text x={cx} y={drawerTextY} {...CABINET_SVG.drawerText}>
            {c.label}
          </text>
        ) : null;
      const drawerKey = `${n}-${m}`;
      const face = { x: x + m * cell + 3, y: y + n * cell + 3, width: cell - 6, height: cell - 6 };
      const handle = { x: cx - 6, y: cy + cell * 0.22 };
      return (
        <g key={drawerKey}>
          <rect {...face} {...CABINET_SVG.face} fill={fillOf(c.tone)} />
          <rect {...handle} {...CABINET_SVG.handle} />
          {drawerLabel}
        </g>
      );
    }),
  );
  return <>{drawers}</>;
}

/** Engkong Liong's wall cabinet: a teak frame, row numbers on the left, column numbers on top, one drawer per pair. */
export function CabinetSvg({ x, y, cell, size, cellOf, rowsCaption, colsCaption }: CabinetSvgProps) {
  const w = size * cell;
  const rowsText = { x: x - 30, y: y - 18 };
  const rowsHeading = rowsCaption ? (
    <text {...rowsText} {...CABINET_SVG.rowsText}>
      {rowsCaption}
    </text>
  ) : null;
  const columnsTextY = y - 18;
  const columnsHeading = colsCaption ? (
    <text x={x + w} y={columnsTextY} {...CABINET_SVG.columnsText}>
      {colsCaption}
    </text>
  ) : null;

  const cabinet = { x: x - 8, y: y - 8, width: w + 16, height: w + 16 };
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
