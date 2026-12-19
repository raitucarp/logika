"use client";

import React from "react";
import { filter, indexOf, map, round, split, trim, zip } from "lodash-es";
import { match } from "ts-pattern";
import type { StageLabels } from "./stage-kit";

export const PTL_VIEW = "0 0 880 330";

export const HUE = {
  night: "#0f2433",
  page: "#F4ECD8",
  line: "rgba(90,70,40,0.35)",
  gold: "#EBC163",
  teal: "#49B6C6",
  warn: "#F06449",
  ink: "#F6F0E4",
  muted: "rgba(246,240,228,0.45)",
  white: "#F2EFE8",
  chalk: "#1F5C6E",
};

export const list = (raw: string | undefined, fallback: string) => map(split(raw ?? fallback, ","), trim);

/** The running example, read from the stage labels: signals (with lantern colours), replies and the book f ("-" = dark). */
export function exampleOf(t: StageLabels) {
  const signals = list(t.signals, "p,m,h,k,j");
  const replies = list(t.replies, "a,b,s,t");
  const colors = list(t.colors, "#F2EFE8,#E5533D,#3FBF7F,#F2C14E,#F08A3C");
  const values = list(t.values, "a,b,s,-,-");
  const book = filter(map(zip(signals, values), ([x, y]) => ({ x: x ?? "", y: y ?? "-" })), ({ y }) => y !== "-");
  const colorOf = (x: string) => colors[indexOf(signals, x)] ?? HUE.gold;
  return { signals, replies, book, colorOf };
}

export interface SceneEntry {
  readonly x: string;
  readonly y: string;
  /** Appearance 0 → 1. */
  readonly p: number;
  readonly tone?: "chalk" | "warn" | "gold";
}

interface WallSvgProps {
  readonly x: number;
  readonly y: number;
  readonly cell: number;
  readonly signals: string[];
  readonly replies: string[];
  readonly entries: SceneEntry[];
  /** Lantern colour of a signal (its column chip). */
  readonly colorOf: (x: string) => string;
  readonly title?: string;
  /** Column lit by a sweeping lamp (index), or -1. */
  readonly sweep?: number;
  readonly colMark?: (x: string) => { text: string; color: string } | null;
}

const dotFill = (tone: SceneEntry["tone"]) =>
  match(tone ?? "chalk")
    .with("warn", () => HUE.warn)
    .with("gold", () => HUE.gold)
    .otherwise(() => HUE.chalk);

/** Nurul's chalk wall: one column per signal (lantern chips along the bottom), one row per reply (first lowest). */
export function WallSvg({ x, y, cell, signals, replies, entries, colorOf, title, sweep = -1, colMark }: WallSvgProps) {
  const w = signals.length * cell;
  const h = replies.length * cell;
  const cx = (s: string) => round(x + indexOf(signals, s) * cell + cell / 2, 2);
  const cy = (r: string) => round(y + h - indexOf(replies, r) * cell - cell / 2, 2);
  const wallTitle = title ? <text x={x + w / 2} y={y - 14} textAnchor="middle" fill={HUE.gold} fontSize="17" fontWeight="bold">{title}</text> : null;
  const sweepBeam = sweep >= 0 ? <rect x={x + sweep * cell} y={y - 6} width={cell} height={h + 12} fill="#FFE2A8" opacity={0.55} /> : null;
  const columnLines = map(signals, (s, i) => <line key={`v${s}`} x1={x + i * cell} y1={y} x2={x + i * cell} y2={y + h} stroke={HUE.line} />);
  const rowLines = map(replies, (r, j) => <line key={`h${r}`} x1={x} y1={y + j * cell} x2={x + w} y2={y + j * cell} stroke={HUE.line} />);
  const replyNames = map(replies, (r) => <text key={`r${r}`} x={x - 20} y={cy(r) + 5} textAnchor="middle" fill={HUE.ink} fontSize="15" fontWeight="bold">{r}</text>);
  const signalTags = map(signals, (s) => {
    const mark = colMark?.(s) ?? null;
    const signalMark = mark ? <text x={cx(s)} y={y + h + 54} textAnchor="middle" fill={mark.color} fontSize="18" fontWeight="bold">{mark.text}</text> : null;
    return (
      <g key={`c${s}`}>
        <rect x={cx(s) - 12} y={y + h + 10} width={24} height={22} rx="6" fill={colorOf(s)} />
        <text x={cx(s)} y={y + h + 26} textAnchor="middle" fill="#0f172a" fontSize="14" fontWeight="bold">{s}</text>
        {signalMark}
      </g>
    );
  });
  const entryDots = map(entries, ({ x, y, p, tone }) => (
    <circle key={`${x}-${y}`} cx={cx(x)} cy={cy(y)} r={round(cell * 0.24 * p, 2)} fill={dotFill(tone)} />
  ));
  return (
    <g>
      {wallTitle}
      <rect x={x - 6} y={y - 6} width={w + 12} height={h + 12} rx="8" fill={HUE.page} />
      {sweepBeam}
      {columnLines}
      {rowLines}
      {replyNames}
      {signalTags}
      {entryDots}
    </g>
  );
}

/** A small lighthouse silhouette whose lamp shines `color` (or stays dark when null). */
export function LighthouseSvg({ x, y, color, glow }: { readonly x: number; readonly y: number; readonly color: string | null; readonly glow: number }) {
  const isLit = color !== null && glow > 0.05;
  const lightBeam = isLit ? <path d={`M${x} ${y + 16} L${x + 150} ${y - 20} L${x + 150} ${y + 52} Z`} fill={color ?? HUE.gold} opacity={0.28 * glow} /> : null;
  const lampFill = isLit ? color ?? HUE.gold : "#1e293b";
  const lampOpacity = isLit ? 0.5 + 0.5 * glow : 1;
  return (
    <g>
      {lightBeam}
      <path d={`M${x - 20} ${y + 150} L${x - 12} ${y + 30} L${x + 12} ${y + 30} L${x + 20} ${y + 150} Z`} fill={HUE.white} />
      <rect x={x - 17} y={y + 24} width={34} height={6} fill="#2f343c" />
      <rect x={x - 11} y={y + 4} width={22} height={20} rx="2" fill={lampFill} stroke="#2f343c" strokeWidth="2" opacity={lampOpacity} />
      <path d={`M${x - 14} ${y + 4} Q${x} ${y - 14} ${x + 14} ${y + 4} Z`} fill="#2f343c" />
      <ellipse cx={x} cy={y + 154} rx={46} ry={10} fill="#8a7f78" />
    </g>
  );
}
