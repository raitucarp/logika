"use client";

import React from "react";
import { find, includes, indexOf, map, max, some, split, trim, zip } from "lodash-es";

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
  readonly titles: [string | undefined, string | undefined, string | undefined];
  readonly pF: number;
  readonly pG: number;
  /** Fade of the faint f and g arrows once the direct arrows take over (1 = full). */
  readonly dim?: number;
  /** Members of C lit in gold. */
  readonly litC?: string[];
  /** Members of A whose two arrows are drawn in gold. */
  readonly litA?: string[];
}

/** Three columns of members, the arrows of f between A and B and of g between B and C, drawn in by progress. */
export function MiniChain(props: MiniChainProps) {
  const { uid, x, y, span, gap, a, b, c, f, g, titles, pF, pG, dim = 1, litC = [], litA = [] } = props;
  const rows = max([a.length, b.length, c.length, 1]) ?? 1;
  const cy = (col: string[], id: string) => rowY(rows, col, id, y, gap);
  const cols: [number, string[]][] = [[x, a], [x + span, b], [x + 2 * span, c]];
  const arrow = (from: number, to: number, y1: number, y2: number, color: string, p: number, key: string) => {
    const arrowHead = p > 0.96 ? `url(#${uid}-${color === HUE.gold ? "gold" : "head"})` : undefined;
    return (
      <path key={key} d={`M${from + 15} ${y1} C${from + span / 2} ${y1} ${to - span / 2} ${y2} ${to - 19} ${y2}`} pathLength={1} strokeDasharray="1"
        strokeDashoffset={1 - p} stroke={color} strokeWidth="2.6" fill="none" opacity={dim} markerEnd={arrowHead} />
    );
  };
  const fOf = (id: string) => find(f, { x: id })?.y ?? "";
  const columns = map(cols, ([cx, col], k) => (
    <g key={`col-${k}`}>
      <text x={cx} y={y - 36} textAnchor="middle" fill={HUE.gold} fontSize="15" fontWeight="bold">{titles[k]}</text>
      <ellipse cx={cx} cy={y + ((rows - 1) * gap) / 2} rx={26} ry={(col.length * gap) / 2 + 6} fill="none" stroke={HUE.muted} strokeWidth="1.4" />
    </g>
  ));
  const firstArrows = map(f, (d) => arrow(x, x + span, cy(a, d.x), cy(b, d.y), includes(litA, d.x) ? HUE.gold : HUE.f, pF, `f-${d.x}`));
  const secondArrows = map(g, (d) => arrow(x + span, x + 2 * span, cy(b, d.x), cy(c, d.y), some(litA, (m) => fOf(m) === d.x) ? HUE.gold : HUE.g, pG, `g-${d.x}`));
  const dots = map(cols, ([cx, col], k) =>
    map(col, (id) => {
      const isLit = k === 2 && includes(litC, id);
      const dotFill = isLit ? HUE.gold : HUE.lake;
      const dotTextFill = isLit ? "#0f172a" : HUE.ink;
      return (
        <g key={`n-${k}-${id}`}>
          <circle cx={cx} cy={cy(col, id)} r={14} fill={dotFill} stroke={[HUE.f, HUE.ink, HUE.g][k]} strokeWidth="2" />
          <text x={cx} y={cy(col, id) + 5} textAnchor="middle" fill={dotTextFill} fontSize="14" fontWeight="bold">{id}</text>
        </g>
      );
    })
  );
  return (
    <g>
      <defs>
        <marker id={`${uid}-head`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill={HUE.ink} />
        </marker>
        <marker id={`${uid}-gold`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill={HUE.gold} />
        </marker>
      </defs>
      {columns}
      {firstArrows}
      {secondArrows}
      {dots}
    </g>
  );
}

/** A tilted verdict stamp. */
export function Stamp({ x, y, text, color, p }: { readonly x: number; readonly y: number; readonly text: string | undefined; readonly color: string; readonly p: number }) {
  return (
    <g opacity={p} transform={`translate(${x}, ${y}) rotate(-4)`}>
      <rect x={-110} y={-17} width={220} height={30} rx="8" fill="rgba(15,23,42,0.75)" stroke={color} strokeWidth="2.5" />
      <text x={0} y={4} textAnchor="middle" fill={color} fontSize="14" fontWeight="bold" letterSpacing="1">{text}</text>
    </g>
  );
}
