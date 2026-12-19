"use client";

import React from "react";
import { find, includes, indexOf, map, max, some, split, trim, zip } from "lodash-es";
import { ArrowheadMarker } from "./ArrowheadMarker";

export const CHN_VIEW = "0 0 880 330";

export const HUE = {
  lake: "#13202e",
  f: "#49B6C6",
  g: "#F06449",
  gold: "#EBC163",
  ink: "#F6F0E4",
  muted: "rgba(246,240,228,0.45)",
  sago: "#E9DCC0",
};

export const list = (raw: string | undefined, fallback: string) => map(split(raw ?? fallback, ","), trim);

/** A function written as two comma lists in the stage labels: the members and their values. */
export const pairsOf = (dom: string[], values: string[]) => map(zip(dom, values), ([x, y]) => ({ x: x ?? "", y: y ?? "" }));

/** Height of member `id` in a column of a chain whose tallest column has `rows` members. */
export const rowY = (rows: number, col: string[], id: string, top: number, gap: number) =>
  top + ((rows - col.length) * gap) / 2 + indexOf(col, id) * gap;

interface MiniChainProps {
  readonly uid: string;
  readonly x: number;
  readonly y: number;
  /** Distance between the columns A, B, C. */
  readonly span: number;
  readonly gap: number;
  readonly a: string[];
  readonly b: string[];
  readonly c: string[];
  readonly f: { x: string; y: string }[];
  readonly g: { x: string; y: string }[];
  readonly titles: readonly [string | undefined, string | undefined, string | undefined];
  readonly pF: number;
  readonly pG: number;
  /** Fade of the faint f and g arrows once the direct arrows take over (1 = full). */
  readonly dim?: number;
  /** Members of C lit in gold. */
  readonly litC?: string[];
  /** Members of A whose two arrows are drawn in gold. */
  readonly litA?: string[];
}

const MINI_CHAIN = {
  arrowLine: { pathLength: 1, strokeDasharray: "1", strokeWidth: "2.6", fill: "none" },
  columnTitle: { textAnchor: "middle", fill: HUE.gold, fontSize: "15", fontWeight: "bold" },
  columnOval: { rx: 26, fill: "none", stroke: HUE.muted, strokeWidth: "1.4" },
  memberDot: { r: 14, strokeWidth: "2" },
  memberText: { textAnchor: "middle", fontSize: "14", fontWeight: "bold" },
} as const;

/** Three columns of members, the arrows of f between A and B and of g between B and C, drawn in by progress. */
export function MiniChain(props: MiniChainProps) {
  const { uid, x, y, span, gap, a, b, c, f, g, titles, pF, pG, dim = 1, litC = [], litA = [] } = props;
  const rows = max([a.length, b.length, c.length, 1]) ?? 1;
  const cy = (col: string[], id: string) => rowY(rows, col, id, y, gap);
  const cols: [number, string[]][] = [
    [x, a],
    [x + span, b],
    [x + 2 * span, c],
  ];
  const arrow = (from: number, to: number, y1: number, y2: number, color: string, p: number, key: string) => {
    const arrowHead = p > 0.96 ? `url(#${uid}-${color === HUE.gold ? "gold" : "head"})` : undefined;
    const arrowLine = {
      d: `M${from + 15} ${y1} C${from + span / 2} ${y1} ${to - span / 2} ${y2} ${to - 19} ${y2}`,
      strokeDashoffset: 1 - p,
    };
    return <path key={key} {...arrowLine} {...MINI_CHAIN.arrowLine} stroke={color} opacity={dim} markerEnd={arrowHead} />;
  };
  const fOf = (id: string) => find(f, { x: id })?.y ?? "";
  const columns = map(cols, ([cx, col], k) => {
    const columnKey = `col-${k}`;
    const columnTitleY = y - 36;
    const columnOval = { cx, cy: y + ((rows - 1) * gap) / 2, ry: (col.length * gap) / 2 + 6 };
    return (
      <g key={columnKey}>
        <text x={cx} y={columnTitleY} {...MINI_CHAIN.columnTitle}>
          {titles[k]}
        </text>
        <ellipse {...columnOval} {...MINI_CHAIN.columnOval} />
      </g>
    );
  });
  const firstArrows = map(f, (d) => arrow(x, x + span, cy(a, d.x), cy(b, d.y), includes(litA, d.x) ? HUE.gold : HUE.f, pF, `f-${d.x}`));
  const secondArrows = map(g, (d) =>
    arrow(x + span, x + 2 * span, cy(b, d.x), cy(c, d.y), some(litA, (m) => fOf(m) === d.x) ? HUE.gold : HUE.g, pG, `g-${d.x}`),
  );
  const dots = map(cols, ([cx, col], k) =>
    map(col, (id) => {
      const isLit = k === 2 && includes(litC, id);
      const dotFill = isLit ? HUE.gold : HUE.lake;
      const dotTextFill = isLit ? "#0f172a" : HUE.ink;
      const memberKey = `n-${k}-${id}`;
      const memberTextY = cy(col, id) + 5;
      return (
        <g key={memberKey}>
          <circle cx={cx} cy={cy(col, id)} {...MINI_CHAIN.memberDot} fill={dotFill} stroke={[HUE.f, HUE.ink, HUE.g][k]} />
          <text x={cx} y={memberTextY} {...MINI_CHAIN.memberText} fill={dotTextFill}>
            {id}
          </text>
        </g>
      );
    }),
  );
  const whiteHeadId = `${uid}-head`;
  const goldHeadId = `${uid}-gold`;
  return (
    <g>
      <defs>
        <ArrowheadMarker id={whiteHeadId} color={HUE.ink} />
        <ArrowheadMarker id={goldHeadId} color={HUE.gold} />
      </defs>
      {columns}
      {firstArrows}
      {secondArrows}
      {dots}
    </g>
  );
}
