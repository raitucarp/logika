"use client";

import React from "react";
import { map, range, round, size, split } from "lodash-es";
import { match } from "ts-pattern";
import { parseBeats, type Bit, type Book } from "../labs/dgn-math";
import type { StageLabels } from "./stage-kit";

export const DGN_VIEW = "0 0 880 330";

export const HUE = {
  ink: "#F6F0E4",
  strike: "#F0CF8F",
  rest: "#3E2716",
  edge: "#C99A52",
  dark: "#4A2F1C",
  gold: "#EBC163",
  teal: "#49B6C6",
  warn: "#F06449",
  muted: "rgba(246,240,228,0.55)",
};

/** Grid geometry shared by the three scenes: song rows from the top, Oma Tine's row below a dashed rule. */
export const GRID = { x: 116, y: 46, w: 34, h: 24, gap: 5 };
export const BEATS = 8;
export const cellX = (n: number) => GRID.x + (n - 1) * (GRID.w + GRID.gap);
export const cellY = (k: number) => GRID.y + (k - 1) * (GRID.h + GRID.gap);

/** The running example from the stage labels: Rio's songs as "1101…|0101…", their titles as "a|b|…". */
export function bookOfLabels(t: StageLabels) {
  const raw = split(t.songs ?? "111111111111|010101010101|110010000000|001111111111|001001001001|000000000000", "|");
  const book: Book = map(raw, (s) => parseBeats(s, BEATS));
  return { book, titles: split(t.titles ?? "", "|"), rows: size(book) };
}

/** y of Oma Tine's row. */
export const tuneY = (rows: number) => cellY(rows + 1) + 10;

export type BarTone = "plain" | "diagonal" | "read" | "clash" | "tune";

const ring = (tone: BarTone) =>
  match(tone)
    .with("diagonal", () => HUE.gold)
    .with("read", () => HUE.gold)
    .with("clash", () => HUE.warn)
    .with("tune", () => HUE.teal)
    .otherwise(() => "none");

const BAR = {
  barBox: { width: GRID.w, height: GRID.h, rx: "5" },
  bitText: { textAnchor: "middle", fontSize: "15", fontWeight: "bold" },
} as const;

/** One kolintang bar: light wood with "1" when struck, dark with "0" when resting, ringed by its tone. */
export function Bar({
  x,
  y,
  bit,
  tone = "plain",
  opacity = 1,
}: {
  readonly x: number;
  readonly y: number;
  readonly bit: Bit;
  readonly tone?: BarTone;
  readonly opacity?: number;
}) {
  const stroke = ring(tone);
  const barFill = bit === 1 ? HUE.strike : HUE.rest;
  const barStroke = stroke === "none" ? HUE.edge : stroke;
  const barStrokeWidth = match(tone)
    .with("plain", () => 1.5)
    .with("read", () => 4.5)
    .otherwise(() => 3);
  const markFill = bit === 1 ? HUE.dark : "#C9AB82";
  const bitText = { x: round(x + GRID.w / 2, 2), y: y + 17 };
  return (
    <g opacity={opacity}>
      <rect x={x} y={y} {...BAR.barBox} fill={barFill} stroke={barStroke} strokeWidth={barStrokeWidth} />
      <text {...bitText} {...BAR.bitText} fill={markFill}>
        {bit}
      </text>
    </g>
  );
}

const BEAT_HEADS = {
  beatNumber: { y: GRID.y - 10, textAnchor: "middle", fill: HUE.muted, fontSize: "14", fontWeight: "bold" },
  rowDots: { x: cellX(BEATS + 1) + 4, fill: HUE.muted, fontSize: "20" },
  columnDots: { x: round(GRID.x - 34, 2), fill: HUE.muted, fontSize: "20" },
} as const;

/** Beat numbers above the grid and the "…" that says every song goes on for ever. */
export function BeatHeads({ rows }: { readonly rows: number }) {
  const beatNumbers = map(range(1, BEATS + 1), (n) => {
    const beatNumberX = round(cellX(n) + GRID.w / 2, 2);
    return (
      <text key={n} x={beatNumberX} {...BEAT_HEADS.beatNumber}>
        {n}
      </text>
    );
  });
  const rowDotsY = cellY(Math.ceil(rows / 2)) + 17;
  const columnDotsY = cellY(rows + 1) - 2;
  return (
    <g>
      {beatNumbers}
      <text {...BEAT_HEADS.rowDots} y={rowDotsY}>
        …
      </text>
      <text {...BEAT_HEADS.columnDots} y={columnDotsY}>
        ⋮
      </text>
    </g>
  );
}

const ROW_NAME_NAME_TEXT = { x: GRID.x - 14, textAnchor: "end", fontSize: "16", fontWeight: "bold" } as const;

/** Row name at the left: s₁, s₂, … (or s̄ for Oma's row). */
export function RowName({ y, label, color = HUE.ink }: { readonly y: number; readonly label: string; readonly color?: string }) {
  const nameTextY = y + 17;
  return (
    <text {...ROW_NAME_NAME_TEXT} y={nameTextY} fill={color}>
      {label}
    </text>
  );
}

const SUB = "₀₁₂₃₄₅₆₇₈₉";
export const subscript = (k: number) => map(String(k), (d) => SUB.charAt(Number(d))).join("");
