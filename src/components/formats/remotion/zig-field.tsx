"use client";

import React from "react";
import { flatMap, map, range } from "lodash-es";
import { HUE } from "./zig-scene-kit";

/** One pan's look in a scene: its salt (0 = brine, 1 = white crust), its text, and an optional ring. */
export interface PanLook {
  readonly salt: number;
  readonly text?: string;
  /** Text opacity; defaults to the salt. */
  readonly textOpacity?: number;
  readonly ring?: string;
}

interface FieldSvgProps {
  readonly x: number;
  readonly y: number;
  readonly cell: number;
  readonly rows: number;
  readonly columns: number;
  readonly look: (n: number, m: number) => PanLook;
  readonly rowLabels?: string[];
  readonly columnLabels?: string[];
  readonly fontSize?: number;
  readonly title?: string;
}

const TITLE_LOOK = { textAnchor: "middle", fill: HUE.gold, fontSize: "17", fontWeight: "bold" } as const;
const COLUMN_HEAD_LOOK = { textAnchor: "middle", fill: HUE.muted, fontSize: "13", fontWeight: "bold" } as const;
const ROW_HEAD_LOOK = { ...COLUMN_HEAD_LOOK, textAnchor: "end" } as const;
const PAN_TEXT_LOOK = { textAnchor: "middle", fill: HUE.dark, fontWeight: "bold" } as const;
const BRINE_LOOK = { rx: "4", fill: HUE.brine } as const;
const SALT_LOOK = { rx: "4", fill: HUE.salt } as const;
const DIKE_LOOK = { rx: "7", fill: HUE.dike } as const;
const NO_RING = "none";
const RING_WIDTH = 3;
/** The dike shows this much between pans, and this much around the field. */
const PAN_MARGIN = 2;
const DIKE_MARGIN = 5;

interface PanSvgProps {
  readonly x: number;
  readonly y: number;
  readonly cell: number;
  readonly fontSize: number;
  readonly look: PanLook;
}

/** The pan's text, when it has one, as visible as its salt unless told otherwise. */
function PanText({ x, y, cell, fontSize, look: { salt, text, textOpacity } }: PanSvgProps) {
  if (!text) return null;
  const centerX = x + cell / 2;
  const baseline = y + cell / 2 + fontSize / 3;
  const opacity = textOpacity ?? salt;
  return <text x={centerX} y={baseline} {...PAN_TEXT_LOOK} fontSize={fontSize} opacity={opacity}>{text}</text>;
}

/** One pan: brine below, its salt crust above, with an optional ring. */
function PanSvg(panProps: PanSvgProps) {
  const { x, y, cell, look: { salt, ring } } = panProps;
  const size = cell - 2 * PAN_MARGIN;
  const panBox = { x: x + PAN_MARGIN, y: y + PAN_MARGIN, width: size, height: size };
  const ringColor = ring ?? NO_RING;
  const ringWidth = ring ? RING_WIDTH : 0;
  return (
    <g>
      <rect {...panBox} {...BRINE_LOOK} />
      <rect {...panBox} {...SALT_LOOK} opacity={salt} stroke={ringColor} strokeWidth={ringWidth} />
      <PanText {...panProps} />
    </g>
  );
}

/** The field's name above it, when it has one. */
function FieldTitle({ x, y, title }: { readonly x: number; readonly y: number; readonly title?: string }) {
  if (!title) return null;
  return <text x={x} y={y} {...TITLE_LOOK}>{title}</text>;
}

/** A corner of the salt field: earthen dikes, brine pans that whiten into salt, row heads on the left and column heads on top. */
export function FieldSvg({ x, y, cell, rows, columns, look, rowLabels, columnLabels, fontSize = 15, title }: FieldSvgProps) {
  const rowTexts = rowLabels ?? map(range(rows), String);
  const columnTexts = columnLabels ?? map(range(columns), String);
  const pans = flatMap(range(rows), (n) => map(range(columns), (m) => ({ n, m })));
  const titleX = x + (columns * cell) / 2;
  const titleY = y - 34;
  const columnHeadY = y - 12;
  const rowHeadX = x - 12;
  const dikeBox = { x: x - DIKE_MARGIN, y: y - DIKE_MARGIN, width: columns * cell + 2 * DIKE_MARGIN, height: rows * cell + 2 * DIKE_MARGIN };

  const columnHeads = map(columnTexts, (columnText, m) => {
    const headX = x + m * cell + cell / 2;
    return <text key={m} x={headX} y={columnHeadY} {...COLUMN_HEAD_LOOK}>{columnText}</text>;
  });
  const rowHeads = map(rowTexts, (rowText, n) => {
    const headY = y + n * cell + cell / 2 + 5;
    return <text key={n} x={rowHeadX} y={headY} {...ROW_HEAD_LOOK}>{rowText}</text>;
  });
  const panCells = map(pans, ({ n, m }) => {
    const panKey = `${n},${m}`;
    const panX = x + m * cell;
    const panY = y + n * cell;
    return <PanSvg key={panKey} x={panX} y={panY} cell={cell} fontSize={fontSize} look={look(n, m)} />;
  });
  return (
    <g>
      <FieldTitle x={titleX} y={titleY} title={title} />
      <rect {...dikeBox} {...DIKE_LOOK} />
      {columnHeads}
      {rowHeads}
      {panCells}
    </g>
  );
}
