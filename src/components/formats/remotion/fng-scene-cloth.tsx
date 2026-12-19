"use client";

import React from "react";
import { indexOf, map } from "lodash-es";
import { match } from "ts-pattern";
import { HUE, type SceneDot } from "./fng-scene-kit-parts";

/** Fill, outline and size of a dot by its tone: wax, a warning red, or a dashed ghost left by a restriction. */
const dotLook = ({ tone, p }: SceneDot) =>
  match(tone ?? "wax")
    .with("ghost", () => ({ fill: "none", stroke: "#64748b", dash: "4 3", scale: 1, opacity: p }))
    .with("warn", () => ({ fill: HUE.warn, stroke: "none", dash: undefined, scale: p, opacity: 1 }))
    .otherwise(() => ({ fill: HUE.wax, stroke: "none", dash: undefined, scale: p, opacity: 1 }));

interface ClothSvgProps {
  readonly x: number;
  readonly y: number;
  readonly cell: number;
  readonly cols: string[];
  readonly rows: string[];
  readonly dots: SceneDot[];
  readonly title?: string;
  readonly colFill?: (c: string) => string;
  readonly rowFill?: (r: string) => string;
}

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

interface ColumnTagsProps {
  readonly cols: string[];
  readonly cx: (c: string) => number;
  readonly y: number;
  readonly h: number;
  readonly colFill: ((c: string) => string) | undefined;
}

/** The arguments along the bottom of the cloth. */
function ColumnTags({ cols, cx, y, h, colFill }: ColumnTagsProps) {
  const columnTags = map(cols, (c) => {
    const columnTagKey = `c${c}`;
    const columnPatch = { x: cx(c) - 13, y: y + h + 10 };
    const columnTextY = y + h + 26;
    return (
      <g key={columnTagKey}>
        <rect {...columnPatch} {...CLOTH_SVG.columnPatch} fill={colFill?.(c) ?? HUE.teal} />
        <text x={cx(c)} y={columnTextY} {...CLOTH_SVG.columnText}>
          {c}
        </text>
      </g>
    );
  });
  return <>{columnTags}</>;
}

interface RowTagsProps {
  readonly rows: string[];
  readonly x: number;
  readonly cy: (r: string) => number;
  readonly rowFill: ((r: string) => string) | undefined;
}

/** The possible values up its left side. */
function RowTags({ rows, x, cy, rowFill }: RowTagsProps) {
  const rowTags = map(rows, (r) => {
    const rowTagKey = `r${r}`;
    const rowPatch = { x: x - 40, y: cy(r) - 11 };
    const rowText = { x: x - 27, y: cy(r) + 5 };
    return (
      <g key={rowTagKey}>
        <rect {...rowPatch} {...CLOTH_SVG.rowPatch} fill={rowFill?.(r) ?? HUE.brown} />
        <text {...rowText} {...CLOTH_SVG.rowText}>
          {r}
        </text>
      </g>
    );
  });
  return <>{rowTags}</>;
}

/** A small batik cloth: columns (the daerah asal) along the bottom, rows (the daerah kawan) up the left, first row lowest. */
export function ClothSvg({ x, y, cell, cols, rows, dots, title, colFill, rowFill }: ClothSvgProps) {
  const w = cols.length * cell;
  const h = rows.length * cell;
  const cx = (c: string) => x + indexOf(cols, c) * cell + cell / 2;
  const cy = (r: string) => y + h - indexOf(rows, r) * cell - cell / 2;
  const titleText = { x: x + w / 2, y: y - 12 };
  const clothTitle = title ? (
    <text {...titleText} {...CLOTH_SVG.titleText}>
      {title}
    </text>
  ) : null;
  const columnLines = map(cols, (c, i) => {
    const columnLineKey = `v${c}`;
    return <line key={columnLineKey} x1={x + i * cell} y1={y} x2={x + i * cell} y2={y + h} stroke={HUE.line} />;
  });
  const rowLines = map(rows, (r, j) => {
    const rowLineKey = `h${r}`;
    return <line key={rowLineKey} x1={x} y1={y + j * cell} x2={x + w} y2={y + j * cell} stroke={HUE.line} />;
  });

  const clothDots = map(dots, (d) => {
    const look = dotLook(d);
    const waxDotKey = `${d.x}-${d.y}`;
    const waxDotRadius = cell * 0.24 * look.scale;
    return (
      <circle
        key={waxDotKey}
        cx={cx(d.x)}
        cy={cy(d.y)}
        r={waxDotRadius}
        fill={look.fill}
        stroke={look.stroke}
        {...CLOTH_SVG.waxDot}
        strokeDasharray={look.dash}
        opacity={look.opacity}
      />
    );
  });
  const cloth = { x: x - 6, y: y - 6, width: w + 12, height: h + 12 };
  return (
    <g>
      {clothTitle}
      <rect {...cloth} {...CLOTH_SVG.cloth} />
      {columnLines}
      {rowLines}
      <rect x={x} y={y} width={w} height={h} {...CLOTH_SVG.border} />
      <ColumnTags cols={cols} cx={cx} y={y} h={h} colFill={colFill} />
      <RowTags rows={rows} x={x} cy={cy} rowFill={rowFill} />
      {clothDots}
    </g>
  );
}
