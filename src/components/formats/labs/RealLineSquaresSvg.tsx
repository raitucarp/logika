"use client";

import React from "react";
import { map, range, round } from "lodash-es";
import { PICTURE_ROLE } from "./lab-looks";
import type { Box, RealLineSquaresSvgProps, TagProps } from "./real-line-squares-svg-types";

const PAD = 34;
const BOARD_SIZE = 252;
const VIEW = BOARD_SIZE + PAD * 2;
const INK = "#2b1a0e";
const HUE = {
  floor: "#e8cfa4",
  floorEdge: "#8a5a32",
  grid: "rgba(138,90,50,0.35)",
  firstFill: "#c0473a",
  firstEdge: "#9e2b22",
  secondFill: "#e2b23c",
  secondEdge: "#7a5a12",
  overlap: "#e98a3a",
  overlapEdge: "#b8561c",
  open: "#1f7f78",
};

const TAG_TAG_TEXT = {
  textAnchor: "middle",
  dominantBaseline: "middle",
  fontWeight: "bold",
  fill: INK,
  stroke: "#fbf3e2",
  strokeWidth: 3,
  paintOrder: "stroke",
} as const;

function Tag({ x, y, text, size = 14 }: TagProps) {
  const tagText = { x: round(x, 2), y: round(y, 2) };
  return (
    <text {...tagText} {...TAG_TAG_TEXT} fontSize={size}>
      {text}
    </text>
  );
}

const SQUARE_SQUARE = { strokeWidth: 2 } as const;

const square = ({ x, y, width }: Box, fill: string, stroke: string, extra: React.SVGProps<SVGRectElement> = {}) => {
  const square = { x: round(PAD + x, 2), y: round(PAD + y, 2), width: round(width, 2), height: round(width, 2) };
  return <rect {...square} fill={fill} stroke={stroke} {...SQUARE_SQUARE} {...extra} />;
};

const REAL_LINE_SQUARES_SVG = {
  gridLine: { stroke: HUE.grid, strokeWidth: 0.8 },
  cornerTag: { size: 13 },
  lowerPanel: { size: 13 },
  upperPanel: { size: 13 },
  drawing: {
    viewBox: `0 0 ${VIEW} ${VIEW}`,
    className: "mx-auto block w-full max-w-[420px] text-ink",
    role: PICTURE_ROLE,
  },
  floorName: {
    x: PAD + BOARD_SIZE / 2,
    y: VIEW - 10,
    textAnchor: "middle",
    fontSize: 15,
    fontWeight: "bold",
    fill: "currentColor",
  },
  ruler: {
    d: `M${PAD} ${VIEW - 26} H${PAD + BOARD_SIZE}`,
    stroke: "currentColor",
    strokeWidth: 1.2,
    markerStart: "url(#rln-tick)",
    markerEnd: "url(#rln-tick)",
  },
  tickMarker: { id: "rln-tick", viewBox: "0 0 2 10", refX: "1", refY: "5", markerWidth: "2", markerHeight: "10" },
  tickBar: { x: "0", y: "0", width: "2", height: "10", fill: "currentColor" },
} as const;

const renderCornerSquare = (corner: Box, index: number) => (
  <g key={index}>{square(corner, "rgba(42,157,143,0.14)", HUE.open, { strokeDasharray: "6 4" })}</g>
);

/**
 * Tennenbaum's picture on a carving board: the floor of side m, panel A (side n) in the lower-left corner, panel B
 * in the upper-right, their overlap of side p = 2n − m, and the two corners of side q = m − n left bare.
 */
export function RealLineSquaresSvg({ squares, tags }: RealLineSquaresSvgProps) {
  const unitSize = BOARD_SIZE / Math.max(1, squares.floorSide);
  const panelWidth = Math.min(squares.panelSide, squares.floorSide) * unitSize;
  const firstBox: Box = { x: 0, y: BOARD_SIZE - panelWidth, width: panelWidth };
  const secondBox: Box = { x: BOARD_SIZE - panelWidth, y: 0, width: panelWidth };
  const box: Box = { x: BOARD_SIZE - panelWidth, y: BOARD_SIZE - panelWidth, width: squares.overlapSide * unitSize };
  const cornerWidth = squares.cornerSide * unitSize;
  const corners: Box[] = [
    { x: 0, y: 0, width: cornerWidth },
    { x: BOARD_SIZE - cornerWidth, y: BOARD_SIZE - cornerWidth, width: cornerWidth },
  ];
  const hasGrid = squares.floorSide <= 30;
  const renderIndex = (index: number) => (
    <g key={index} {...REAL_LINE_SQUARES_SVG.gridLine}>
      <line x1={PAD + index * unitSize} y1={PAD} x2={PAD + index * unitSize} y2={PAD + BOARD_SIZE} />
      <line x1={PAD} y1={PAD + index * unitSize} x2={PAD + BOARD_SIZE} y2={PAD + index * unitSize} />
    </g>
  );

  const gridLines = hasGrid ? map(range(1, squares.floorSide), renderIndex) : null;
  const overlapSquare = squares.isOverlapping ? square(box, HUE.overlap, HUE.overlapEdge, { fillOpacity: 0.95 }) : null;
  const cornerSquares = squares.isOverlapping ? map(corners, renderCornerSquare) : null;
  const sharedTag = { x: PAD + box.x + box.width / 2, y: PAD + box.y + box.width / 2 };
  const overlapTag = squares.isOverlapping ? <Tag {...sharedTag} text={tags.overlap} /> : null;
  const renderCornerTag = ({ x, width, y }: Box, index: number) => {
    const cornerTag = { x: PAD + x + width / 2, y: PAD + y + width / 2 };
    return <Tag key={index} {...cornerTag} text={tags.corner} {...REAL_LINE_SQUARES_SVG.cornerTag} />;
  };
  const cornerTags = squares.isOverlapping ? map(corners, renderCornerTag) : null;
  const lowerPanelTag = { x: PAD + cornerWidth / 2, y: PAD + BOARD_SIZE - cornerWidth / 2 };
  const firstPanelTag = squares.isOverlapping ? (
    <Tag {...lowerPanelTag} text={tags.panel} {...REAL_LINE_SQUARES_SVG.lowerPanel} />
  ) : null;
  const upperPanelTag = { x: PAD + BOARD_SIZE - cornerWidth / 2, y: PAD + cornerWidth / 2 };
  const secondPanelTag = squares.isOverlapping ? (
    <Tag {...upperPanelTag} text={tags.panel} {...REAL_LINE_SQUARES_SVG.upperPanel} />
  ) : null;
  return (
    <svg {...REAL_LINE_SQUARES_SVG.drawing}>
      {square({ x: 0, y: 0, width: BOARD_SIZE }, HUE.floor, HUE.floorEdge)}
      {gridLines}
      {square(firstBox, HUE.firstFill, HUE.firstEdge, { fillOpacity: 0.62 })}
      {square(secondBox, HUE.secondFill, HUE.secondEdge, { fillOpacity: 0.62 })}
      {overlapSquare}
      {cornerSquares}
      {overlapTag}
      {cornerTags}
      {firstPanelTag}
      {secondPanelTag}
      <text {...REAL_LINE_SQUARES_SVG.floorName}>{tags.floor}</text>
      <path {...REAL_LINE_SQUARES_SVG.ruler} />
      <defs>
        <marker {...REAL_LINE_SQUARES_SVG.tickMarker}>
          <rect {...REAL_LINE_SQUARES_SVG.tickBar} />
        </marker>
      </defs>
    </svg>
  );
}
