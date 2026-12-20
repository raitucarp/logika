"use client";

import React from "react";
import { map, range, round } from "lodash-es";
import type { Squares } from "./rln-math";
import { PICTURE_ROLE } from "./lab-looks";

const PAD = 34;
const S = 252;
const VIEW = S + PAD * 2;
const INK = "#2b1a0e";
const HUE = {
  floor: "#e8cfa4",
  floorEdge: "#8a5a32",
  grid: "rgba(138,90,50,0.35)",
  a: "#c0473a",
  aEdge: "#9e2b22",
  b: "#e2b23c",
  bEdge: "#7a5a12",
  overlap: "#e98a3a",
  overlapEdge: "#b8561c",
  open: "#1f7f78",
};

interface Box {
  readonly x: number;
  readonly y: number;
  readonly w: number;
}

const TAG_TAG_TEXT = {
  textAnchor: "middle",
  dominantBaseline: "middle",
  fontWeight: "bold",
  fill: INK,
  stroke: "#fbf3e2",
  strokeWidth: 3,
  paintOrder: "stroke",
} as const;

function Tag({ x, y, text, size = 14 }: { readonly x: number; readonly y: number; readonly text: string; readonly size?: number }) {
  const tagText = { x: round(x, 2), y: round(y, 2) };
  return (
    <text {...tagText} {...TAG_TAG_TEXT} fontSize={size}>
      {text}
    </text>
  );
}

const SQ_SQUARE = { strokeWidth: 2 } as const;

const sq = ({ x, y, w }: Box, fill: string, stroke: string, extra: React.SVGProps<SVGRectElement> = {}) => {
  const square = { x: round(PAD + x, 2), y: round(PAD + y, 2), width: round(w, 2), height: round(w, 2) };
  return <rect {...square} fill={fill} stroke={stroke} {...SQ_SQUARE} {...extra} />;
};

const RLN_SQUARES_SVG = {
  gridLine: { stroke: HUE.grid, strokeWidth: 0.8 },
  cornerTag: { size: 13 },
  lowerPanel: { size: 13 },
  upperPanel: { size: 13 },
  drawing: { viewBox: `0 0 ${VIEW} ${VIEW}`, className: "mx-auto block w-full max-w-[420px] text-ink", role: PICTURE_ROLE },
  floorName: { x: PAD + S / 2, y: VIEW - 10, textAnchor: "middle", fontSize: 15, fontWeight: "bold", fill: "currentColor" },
  ruler: {
    d: `M${PAD} ${VIEW - 26} H${PAD + S}`,
    stroke: "currentColor",
    strokeWidth: 1.2,
    markerStart: "url(#rln-tick)",
    markerEnd: "url(#rln-tick)",
  },
  tickMarker: { id: "rln-tick", viewBox: "0 0 2 10", refX: "1", refY: "5", markerWidth: "2", markerHeight: "10" },
  tickBar: { x: "0", y: "0", width: "2", height: "10", fill: "currentColor" },
} as const;

/**
 * Tennenbaum's picture on a carving board: the floor of side m, panel A (side n) in the lower-left corner, panel B
 * in the upper-right, their overlap of side p = 2n − m, and the two corners of side q = m − n left bare.
 */
export function RlnSquaresSvg({
  s,
  tags,
}: {
  readonly s: Squares;
  readonly tags: { floor: string; panel: string; overlap: string; corner: string };
}) {
  const u = S / Math.max(1, s.m);
  const nw = Math.min(s.n, s.m) * u;
  const a: Box = { x: 0, y: S - nw, w: nw };
  const b: Box = { x: S - nw, y: 0, w: nw };
  const o: Box = { x: S - nw, y: S - nw, w: s.p * u };
  const qw = s.q * u;
  const corners: Box[] = [
    { x: 0, y: 0, w: qw },
    { x: S - qw, y: S - qw, w: qw },
  ];
  const hasGrid = s.m <= 30;

  const gridLines = hasGrid
    ? map(range(1, s.m), (i) => (
        <g key={i} {...RLN_SQUARES_SVG.gridLine}>
          <line x1={PAD + i * u} y1={PAD} x2={PAD + i * u} y2={PAD + S} />
          <line x1={PAD} y1={PAD + i * u} x2={PAD + S} y2={PAD + i * u} />
        </g>
      ))
    : null;
  const overlapSquare = s.isOverlapping ? sq(o, HUE.overlap, HUE.overlapEdge, { fillOpacity: 0.95 }) : null;
  const cornerSquares = s.isOverlapping
    ? map(corners, (c, i) => <g key={i}>{sq(c, "rgba(42,157,143,0.14)", HUE.open, { strokeDasharray: "6 4" })}</g>)
    : null;
  const sharedTag = { x: PAD + o.x + o.w / 2, y: PAD + o.y + o.w / 2 };
  const overlapTag = s.isOverlapping ? <Tag {...sharedTag} text={tags.overlap} /> : null;
  const cornerTags = s.isOverlapping
    ? map(corners, ({ x, w, y }, i) => {
        const cornerTag = { x: PAD + x + w / 2, y: PAD + y + w / 2 };
        return <Tag key={i} {...cornerTag} text={tags.corner} {...RLN_SQUARES_SVG.cornerTag} />;
      })
    : null;
  const lowerPanelTag = { x: PAD + qw / 2, y: PAD + S - qw / 2 };
  const firstPanelTag = s.isOverlapping ? <Tag {...lowerPanelTag} text={tags.panel} {...RLN_SQUARES_SVG.lowerPanel} /> : null;
  const upperPanelTag = { x: PAD + S - qw / 2, y: PAD + qw / 2 };
  const secondPanelTag = s.isOverlapping ? <Tag {...upperPanelTag} text={tags.panel} {...RLN_SQUARES_SVG.upperPanel} /> : null;
  return (
    <svg {...RLN_SQUARES_SVG.drawing}>
      {sq({ x: 0, y: 0, w: S }, HUE.floor, HUE.floorEdge)}
      {gridLines}
      {sq(a, HUE.a, HUE.aEdge, { fillOpacity: 0.62 })}
      {sq(b, HUE.b, HUE.bEdge, { fillOpacity: 0.62 })}
      {overlapSquare}
      {cornerSquares}
      {overlapTag}
      {cornerTags}
      {firstPanelTag}
      {secondPanelTag}
      <text {...RLN_SQUARES_SVG.floorName}>{tags.floor}</text>
      <path {...RLN_SQUARES_SVG.ruler} />
      <defs>
        <marker {...RLN_SQUARES_SVG.tickMarker}>
          <rect {...RLN_SQUARES_SVG.tickBar} />
        </marker>
      </defs>
    </svg>
  );
}
