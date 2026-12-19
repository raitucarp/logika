"use client";

import React from "react";
import { flatMap, map, range, round } from "lodash-es";

export const ZIG_VIEW = "0 0 880 330";

export const HUE = {
  dike: "#8A6F55",
  brine: "#7FAEB6",
  salt: "#F7F4EC",
  ink: "#F6F0E4",
  dark: "#3B2F24",
  gold: "#EBC163",
  teal: "#49B6C6",
  warn: "#F06449",
  muted: "rgba(246,240,228,0.55)",
};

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

/** A corner of the salt field: earthen dikes, brine pans that whiten into salt, row heads on the left and column heads on top. */
export function FieldSvg({ x, y, cell, rows, columns, look, rowLabels, columnLabels, fontSize = 15, title }: FieldSvgProps) {
  const rowText = rowLabels ?? map(range(rows), String);
  const colText = columnLabels ?? map(range(columns), String);
  const pans = flatMap(range(rows), (n) => map(range(columns), (m) => ({ n, m })));
  const fieldTitle = title ? <text x={x + (columns * cell) / 2} y={y - 34} textAnchor="middle" fill={HUE.gold} fontSize="17" fontWeight="bold">{title}</text> : null;
  const columnHeads = map(colText, (c, m) => <text key={`c${m}`} x={x + m * cell + cell / 2} y={y - 12} textAnchor="middle" fill={HUE.muted} fontSize="13" fontWeight="bold">{c}</text>);
  const rowHeads = map(rowText, (r, n) => <text key={`r${n}`} x={x - 12} y={y + n * cell + cell / 2 + 5} textAnchor="end" fill={HUE.muted} fontSize="13" fontWeight="bold">{r}</text>);
  const panCells = map(pans, ({ n, m }) => {
    const l = look(n, m);
    const ringWidth = l.ring ? 3 : 0;
    const panLabel = l.text ? <text x={x + m * cell + cell / 2} y={y + n * cell + cell / 2 + fontSize / 3} textAnchor="middle" fill={HUE.dark} fontSize={fontSize} fontWeight="bold" opacity={l.textOpacity ?? l.salt}>{l.text}</text> : null;
    return (
      <g key={`${n},${m}`}>
        <rect x={x + m * cell + 2} y={y + n * cell + 2} width={cell - 4} height={cell - 4} rx="4" fill={HUE.brine} />
        <rect x={x + m * cell + 2} y={y + n * cell + 2} width={cell - 4} height={cell - 4} rx="4" fill={HUE.salt} opacity={l.salt} stroke={l.ring ?? "none"} strokeWidth={ringWidth} />
        {panLabel}
      </g>
    );
  });
  return (
    <g>
      {fieldTitle}
      <rect x={x - 5} y={y - 5} width={columns * cell + 10} height={rows * cell + 10} rx="7" fill={HUE.dike} />
      {columnHeads}
      {rowHeads}
      {panCells}
    </g>
  );
}

/** The rake's trail through pan centres (only the part drawn so far: `p` from 0 to the number of legs). */
export function TrailSvg({ x, y, cell, points, p, color = HUE.gold }: { readonly x: number; readonly y: number; readonly cell: number; readonly points: { n: number; m: number }[]; readonly p: number; readonly color?: string }) {
  const whole = Math.floor(p);
  const shown = points.slice(0, Math.min(points.length, whole + 1));
  const next = points[whole + 1];
  const from = shown[shown.length - 1];
  const f = p - whole;
  const tail = next && from ? [{ n: from.n + (next.n - from.n) * f, m: from.m + (next.m - from.m) * f }] : [];
  const path = map([...shown, ...tail], ({ m, n }) => `${round(x + m * cell + cell / 2, 2)},${round(y + n * cell + cell / 2, 2)}`).join(" ");
  return <polyline points={path} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />;
}

/** The salt farmer's rake as a small mark: a handle and a toothed head. */
export function RakeSvg({ x, y }: { readonly x: number; readonly y: number }) {
  const rakeTeeth = map(range(5), (i) => <line key={i} x1={-7 + i * 3.5} y1={2} x2={-7 + i * 3.5} y2={7} stroke="#8A5A33" strokeWidth="1.6" />);
  return (
    <g transform={`translate(${round(x, 2)} ${round(y, 2)})`}>
      <line x1={0} y1={0} x2={22} y2={-26} stroke="#C99A62" strokeWidth="3" strokeLinecap="round" />
      <rect x={-9} y={-2} width={18} height={4} rx="1.5" fill="#8A5A33" />
      {rakeTeeth}
    </g>
  );
}
