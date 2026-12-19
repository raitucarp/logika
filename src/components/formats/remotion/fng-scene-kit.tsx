"use client";

import React from "react";
import { indexOf, map, split, trim, zip } from "lodash-es";
import { match } from "ts-pattern";
import type { StageLabels } from "./stage-kit";

export const FNG_VIEW = "0 0 880 330";

export const HUE = {
  cloth: "#F3E7CC",
  line: "rgba(122,90,50,0.45)",
  wax: "#3B2A7A",
  warn: "#F06449",
  gold: "#EBC163",
  teal: "#49B6C6",
  ink: "#F6F0E4",
  brown: "#9C6B3C",
};

export const list = (raw: string | undefined, fallback: string) => map(split(raw ?? fallback, ","), trim);

/** Domain, codomain and the values f(x) of the running example, read from the stage labels. */
export function exampleOf(t: StageLabels) {
  const cols = list(t.domain, "j,b,h,k");
  const rows = list(t.codomain, "n,s,m");
  const values = list(t.values, "n,m,m,n");
  const dots = map(zip(cols, values), ([x, y]) => ({ x: x ?? "", y: y ?? "" }));
  return { cols, rows, dots };
}

export interface SceneDot {
  readonly x: string;
  readonly y: string;
  /** Appearance 0 → 1. */
  readonly p: number;
  readonly tone?: "wax" | "warn" | "ghost";
}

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

/** A small batik cloth: columns (the daerah asal) along the bottom, rows (the daerah kawan) up the left, first row lowest. */
export function ClothSvg({ x, y, cell, cols, rows, dots, title, colFill, rowFill }: ClothSvgProps) {
  const w = cols.length * cell;
  const h = rows.length * cell;
  const cx = (c: string) => x + indexOf(cols, c) * cell + cell / 2;
  const cy = (r: string) => y + h - indexOf(rows, r) * cell - cell / 2;
  const clothTitle = title ? <text x={x + w / 2} y={y - 12} textAnchor="middle" fill={HUE.gold} fontSize="17" fontWeight="bold">{title}</text> : null;
  const columnLines = map(cols, (c, i) => <line key={`v${c}`} x1={x + i * cell} y1={y} x2={x + i * cell} y2={y + h} stroke={HUE.line} />);
  const rowLines = map(rows, (r, j) => <line key={`h${r}`} x1={x} y1={y + j * cell} x2={x + w} y2={y + j * cell} stroke={HUE.line} />);
  const columnTags = map(cols, (c) => (
    <g key={`c${c}`}>
      <rect x={cx(c) - 13} y={y + h + 10} width={26} height={22} rx="6" fill={colFill?.(c) ?? HUE.teal} />
      <text x={cx(c)} y={y + h + 26} textAnchor="middle" fill="#0f172a" fontSize="14" fontWeight="bold">{c}</text>
    </g>
  ));
  const rowTags = map(rows, (r) => (
    <g key={`r${r}`}>
      <rect x={x - 40} y={cy(r) - 11} width={26} height={22} rx="6" fill={rowFill?.(r) ?? HUE.brown} />
      <text x={x - 27} y={cy(r) + 5} textAnchor="middle" fill="#0f172a" fontSize="14" fontWeight="bold">{r}</text>
    </g>
  ));
  const clothDots = map(dots, (d) => {
    const look = dotLook(d);
    return (
      <circle key={`${d.x}-${d.y}`} cx={cx(d.x)} cy={cy(d.y)} r={cell * 0.24 * look.scale} fill={look.fill} stroke={look.stroke}
        strokeWidth={2} strokeDasharray={look.dash} opacity={look.opacity} />
    );
  });
  return (
    <g>
      {clothTitle}
      <rect x={x - 6} y={y - 6} width={w + 12} height={h + 12} rx="8" fill={HUE.cloth} />
      {columnLines}
      {rowLines}
      <rect x={x} y={y} width={w} height={h} fill="none" stroke={HUE.line} />
      {columnTags}
      {rowTags}
      {clothDots}
    </g>
  );
}

/** A rubber stamp verdict under a panel. */
export function Stamp({ x, y, text, color, p }: { readonly x: number; readonly y: number; readonly text: string | undefined; readonly color: string; readonly p: number }) {
  return (
    <g opacity={p} transform={`translate(${x}, ${y}) rotate(-4)`}>
      <rect x={-92} y={-17} width={184} height={30} rx="8" fill="rgba(15,23,42,0.7)" stroke={color} strokeWidth="2.5" />
      <text x={0} y={4} textAnchor="middle" fill={color} fontSize="14" fontWeight="bold" letterSpacing="1">{text}</text>
    </g>
  );
}
