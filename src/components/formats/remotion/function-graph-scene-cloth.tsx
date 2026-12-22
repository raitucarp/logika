"use client";

import { indexOf, map } from "lodash-es";
import { match } from "ts-pattern";
import { HUE, type SceneDot } from "./function-graph-scene-kit-parts";
import type { ClothSvgProps, ColumnTagsProps, RowTagsProps } from "./function-graph-scene-cloth-types";
import * as Drawing from "@/components/ui/Drawing";

/** Fill, outline and size of a dot by its tone: wax, a warning red, or a dashed ghost left by a restriction. */
const dotLook = ({ tone, progress }: SceneDot) => {
  const whenGhost = () => ({ fill: "none", stroke: "#64748b", dash: "4 3", scale: 1, opacity: progress });
  const whenWarn = () => ({ fill: HUE.warn, stroke: "none", dash: undefined, scale: progress, opacity: 1 });
  const otherwiseWaxDot = () => ({ fill: HUE.wax, stroke: "none", dash: undefined, scale: progress, opacity: 1 });
  return match(tone ?? "wax")
    .with("ghost", whenGhost)
    .with("warn", whenWarn)
    .otherwise(otherwiseWaxDot);
};

const CLOTH_SVG = {
  titleText: { textAnchor: "middle", fill: HUE.gold, fontSize: "17", fontWeight: "bold" },
  columnPatch: { width: 26, height: 22, rx: "6" },
  columnText: { textAnchor: "middle", fill: "#0f172a", fontSize: "14", fontWeight: "bold" },
  rowPatch: { width: 26, height: 22, rx: "6" },
  rowText: { textAnchor: "middle", fill: "#0f172a", fontSize: "14", fontWeight: "bold" },
  waxDot: { strokeWidth: 2 },
  cloth: { rx: "8", fill: HUE.cloth },
  border: { fill: "none", stroke: HUE.line },
} as const;

/** The arguments along the bottom of the cloth. */
function ColumnTags({ columns, centerX, y, height, columnFill }: ColumnTagsProps) {
  const renderColumnTag = (column: string) => {
    const columnTagKey = `c${column}`;
    const columnPatch = { x: centerX(column) - 13, y: y + height + 10 };
    const columnTextY = y + height + 26;
    const columnColor = columnFill?.(column) ?? HUE.teal;
    return (
      <g key={columnTagKey}>
        <rect {...columnPatch} {...CLOTH_SVG.columnPatch} fill={columnColor} />
        <text x={centerX(column)} y={columnTextY} {...CLOTH_SVG.columnText}>
          {column}
        </text>
      </g>
    );
  };
  const columnTags = map(columns, renderColumnTag);
  return <>{columnTags}</>;
}

/** The possible values up its left side. */
function RowTags({ rows, x, centerY, rowFill }: RowTagsProps) {
  const renderRowTag = (row: string) => {
    const rowTagKey = `r${row}`;
    const rowPatch = { x: x - 40, y: centerY(row) - 11 };
    const rowText = { x: x - 27, y: centerY(row) + 5 };
    const rowColor = rowFill?.(row) ?? HUE.brown;
    return (
      <g key={rowTagKey}>
        <rect {...rowPatch} {...CLOTH_SVG.rowPatch} fill={rowColor} />
        <text {...rowText} {...CLOTH_SVG.rowText}>
          {row}
        </text>
      </g>
    );
  };
  const rowTags = map(rows, renderRowTag);
  return <>{rowTags}</>;
}

/** A small batik cloth: columns (the daerah asal) along the bottom, rows (the daerah kawan) up the left, first row lowest. */
export function ClothSvg({ x, y, cell, columns, rows, dots, title, columnFill, rowFill }: ClothSvgProps) {
  const width = columns.length * cell;
  const height = rows.length * cell;
  const centerX = (column: string) => x + indexOf(columns, column) * cell + cell / 2;
  const centerY = (row: string) => y + height - indexOf(rows, row) * cell - cell / 2;
  const titleText = { x: x + width / 2, y: y - 12 };
  const clothTitle = title ? (
    <Drawing.Text {...titleText} {...CLOTH_SVG.titleText}>
      {title}
    </Drawing.Text>
  ) : null;
  const renderColumnLine = (column: string, index: number) => {
    const columnLineKey = `v${column}`;
    return (
      <Drawing.Line
        key={columnLineKey}
        x1={x + index * cell}
        y1={y}
        x2={x + index * cell}
        y2={y + height}
        stroke={HUE.line}
      />
    );
  };
  const columnLines = map(columns, renderColumnLine);
  const renderRowLine = (row: string, index: number) => {
    const rowLineKey = `h${row}`;
    return (
      <Drawing.Line
        key={rowLineKey}
        x1={x}
        y1={y + index * cell}
        x2={x + width}
        y2={y + index * cell}
        stroke={HUE.line}
      />
    );
  };
  const rowLines = map(rows, renderRowLine);
  const renderClothDot = (dot: SceneDot) => {
    const look = dotLook(dot);
    const waxDotKey = `${dot.x}-${dot.y}`;
    const waxDotRadius = cell * 0.24 * look.scale;
    return (
      <Drawing.Circle
        key={waxDotKey}
        cx={centerX(dot.x)}
        cy={centerY(dot.y)}
        r={waxDotRadius}
        fill={look.fill}
        stroke={look.stroke}
        {...CLOTH_SVG.waxDot}
        strokeDasharray={look.dash}
        opacity={look.opacity}
      />
    );
  };

  const clothDots = map(dots, renderClothDot);
  const cloth = { x: x - 6, y: y - 6, width: width + 12, height: height + 12 };
  return (
    <Drawing.Group>
      {clothTitle}
      <Drawing.Rectangle {...cloth} {...CLOTH_SVG.cloth} />
      {columnLines}
      {rowLines}
      <Drawing.Rectangle x={x} y={y} width={width} height={height} {...CLOTH_SVG.border} />
      <ColumnTags columns={columns} centerX={centerX} y={y} height={height} columnFill={columnFill} />
      <RowTags rows={rows} x={x} centerY={centerY} rowFill={rowFill} />
      {clothDots}
    </Drawing.Group>
  );
}
