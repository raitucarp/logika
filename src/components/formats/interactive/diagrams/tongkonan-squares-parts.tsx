import React from "react";
import { map, range } from "lodash-es";
import { INK, NO_OUTLINE, washOf } from "./inks";

export const WOOD = washOf(INK.gold, 16);

/** The floor of side m = 7 boards, U units each, with its top-left corner at (X, Y); panels of side n = 5. */
const FLOOR_SIDE = 7;

const PANEL_SIDE = 5;

export const BOARD_WIDTH = 8;

export const X = 6;

export const Y = 12;

export const FLOOR_WIDTH = FLOOR_SIDE * BOARD_WIDTH;

const OVERLAP_WIDTH = (2 * PANEL_SIDE - FLOOR_SIDE) * BOARD_WIDTH;

export const CORNER_WIDTH = (FLOOR_SIDE - PANEL_SIDE) * BOARD_WIDTH;

const LABEL_TEXT = { textAnchor: "middle", fontWeight: "bold", stroke: NO_OUTLINE } as const;

interface LabelProps {
  readonly x: number;
  readonly y: number;
  readonly content: string;
  readonly color?: string;
  readonly size?: number;
}

export function Label({ x, y, content, color = INK.soft, size = 4 }: LabelProps) {
  return (
    <text x={x} y={y} {...LABEL_TEXT} fontSize={size} fill={color}>
      {content}
    </text>
  );
}

const FLOOR = {
  gridLine: { stroke: INK.soft, strokeWidth: "0.3", strokeOpacity: "0.5" },
  boards: { x: X, y: Y, width: FLOOR_WIDTH, height: FLOOR_WIDTH, fill: WOOD, stroke: INK.soft, strokeWidth: "1.1" },
  sideLabel: { x: X + FLOOR_WIDTH / 2, y: Y + FLOOR_WIDTH + 7, content: String(FLOOR_SIDE) },
} as const;

const renderGridLine = (index: number) => {
  const gridLinePath = `M${X + index * BOARD_WIDTH} ${Y} V${Y + FLOOR_WIDTH} M${X} ${Y + index * BOARD_WIDTH} H${X + FLOOR_WIDTH}`;
  return <path key={index} d={gridLinePath} {...FLOOR.gridLine} />;
};

/** Step 1 · the floor of 7 × 7 boards. */
export function Floor() {
  const gridLines = map(range(1, FLOOR_SIDE), renderGridLine);
  return (
    <>
      <rect {...FLOOR.boards} />
      {gridLines}
      <Label {...FLOOR.sideLabel} />
    </>
  );
}

const PANEL = {
  area: { width: PANEL_SIDE * BOARD_WIDTH, height: PANEL_SIDE * BOARD_WIDTH, fillOpacity: "0.3", strokeWidth: "1.2" },
  ring: { r: 5, strokeWidth: "0.8" },
} as const;

interface PanelProps {
  readonly which: "a" | "b";
}

/** Steps 2 and 3 · panel A (front-left, drawn lower-left) and panel B (back-right, upper-right). */
export function Panel({ which }: PanelProps) {
  const x = which === "a" ? X : X + FLOOR_WIDTH - PANEL_SIDE * BOARD_WIDTH;
  const y = which === "a" ? Y + FLOOR_WIDTH - PANEL_SIDE * BOARD_WIDTH : Y;
  const panelColor = which === "a" ? INK.primary : INK.gold;
  const ring = { cx: x + (PANEL_SIDE * BOARD_WIDTH) / 2, cy: y + (PANEL_SIDE * BOARD_WIDTH) / 2 };
  return (
    <>
      <rect x={x} y={y} {...PANEL.area} fill={panelColor} stroke={panelColor} />
      <circle {...ring} {...PANEL.ring} stroke={panelColor} />
    </>
  );
}

const OVERLAP = {
  area: {
    x: X + CORNER_WIDTH,
    y: Y + CORNER_WIDTH,
    width: OVERLAP_WIDTH,
    height: OVERLAP_WIDTH,
    fill: INK.gold,
    fillOpacity: "0.55",
    stroke: INK.soft,
    strokeWidth: "1.2",
  },
  sideLabel: { x: X + FLOOR_WIDTH / 2, y: Y + FLOOR_WIDTH / 2 + 1.5, content: String(OVERLAP_WIDTH / BOARD_WIDTH) },
} as const;

/** Step 4 · the overlap of side p = 3. */
export function Overlap() {
  return (
    <>
      <rect {...OVERLAP.area} />
      <Label {...OVERLAP.sideLabel} />
    </>
  );
}
