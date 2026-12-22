"use client";

import React from "react";
import { constant, map, range, round, size, split, join } from "lodash-es";
import { match } from "ts-pattern";
import { parseBeats, type Bit, type Book } from "../labs/diagonal-math";
import type { StageLabels } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

export const DIAGONAL_VIEW = "0 0 880 330";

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
export const GRID = { x: 116, y: 46, width: 34, height: 24, gap: 5 };
export const BEATS = 8;
export const cellX = (beatNumber: number) => GRID.x + (beatNumber - 1) * (GRID.width + GRID.gap);
export const cellY = (songNumber: number) => GRID.y + (songNumber - 1) * (GRID.height + GRID.gap);

const parseBeatsSongText = (songText: string) => parseBeats(songText, BEATS);

/** The running example from the stage labels: Rio's songs as "1101…|0101…", their titles as "a|b|…". */
export function bookOfLabels(labels: StageLabels) {
  const raw = split(
    labels.songs ?? "111111111111|010101010101|110010000000|001111111111|001001001001|000000000000",
    "|"
  );
  const book: Book = map(raw, parseBeatsSongText);
  return { book, titles: split(labels.titles ?? "", "|"), rows: size(book) };
}

/** y of Oma Tine's row. */
export const tuneY = (rows: number) => cellY(rows + 1) + 10;

export type BarTone = "plain" | "diagonal" | "read" | "clash" | "tune";

const ring = (tone: BarTone) =>
  match(tone)
    .with("diagonal", constant(HUE.gold))
    .with("read", constant(HUE.gold))
    .with("clash", constant(HUE.warn))
    .with("tune", constant(HUE.teal))
    .otherwise(constant("none"));

const BAR = {
  barBox: { width: GRID.width, height: GRID.height, rx: "5" },
  bitText: { textAnchor: "middle", fontSize: "15", fontWeight: "bold" },
} as const;

interface BarProps {
  readonly x: number;
  readonly y: number;
  readonly bit: Bit;
  readonly tone?: BarTone;
  readonly opacity?: number;
}

/** One kolintang bar: light wood with "1" when struck, dark with "0" when resting, ringed by its tone. */
export function Bar({ x, y, bit, tone = "plain", opacity = 1 }: BarProps) {
  const stroke = ring(tone);
  const barFill = bit === 1 ? HUE.strike : HUE.rest;
  const barStroke = stroke === "none" ? HUE.edge : stroke;
  const barStrokeWidth = match(tone).with("plain", constant(1.5)).with("read", constant(4.5)).otherwise(constant(3));
  const markFill = bit === 1 ? HUE.dark : "#C9AB82";
  const bitText = { x: round(x + GRID.width / 2, 2), y: y + 17 };
  return (
    <Drawing.Group opacity={opacity}>
      <Drawing.Rectangle x={x} y={y} {...BAR.barBox} fill={barFill} stroke={barStroke} strokeWidth={barStrokeWidth} />
      <Drawing.Text {...bitText} {...BAR.bitText} fill={markFill}>
        {bit}
      </Drawing.Text>
    </Drawing.Group>
  );
}

const BEAT_HEADS = {
  beatNumber: { y: GRID.y - 10, textAnchor: "middle", fill: HUE.muted, fontSize: "14", fontWeight: "bold" },
  rowDots: { x: cellX(BEATS + 1) + 4, fill: HUE.muted, fontSize: "20" },
  columnDots: { x: round(GRID.x - 34, 2), fill: HUE.muted, fontSize: "20" },
} as const;

const renderBeatNumber = (beat: number) => {
  const beatNumberX = round(cellX(beat) + GRID.width / 2, 2);
  return (
    <text key={beat} x={beatNumberX} {...BEAT_HEADS.beatNumber}>
      {beat}
    </text>
  );
};

interface BeatHeadsProps {
  readonly rows: number;
}

/** Beat numbers above the grid and the "…" that says every song goes on for ever. */
export function BeatHeads({ rows }: BeatHeadsProps) {
  const beatNumbers = map(range(1, BEATS + 1), renderBeatNumber);
  const rowDotsY = cellY(Math.ceil(rows / 2)) + 17;
  const columnDotsY = cellY(rows + 1) - 2;
  return (
    <Drawing.Group>
      {beatNumbers}
      <Drawing.Text {...BEAT_HEADS.rowDots} y={rowDotsY}>
        …
      </Drawing.Text>
      <Drawing.Text {...BEAT_HEADS.columnDots} y={columnDotsY}>
        ⋮
      </Drawing.Text>
    </Drawing.Group>
  );
}

const ROW_NAME_NAME_TEXT = { x: GRID.x - 14, textAnchor: "end", fontSize: "16", fontWeight: "bold" } as const;

interface RowNameProps {
  readonly y: number;
  readonly label: string;
  readonly color?: string;
}

/** Row name at the left: s₁, s₂, … (or s̄ for Oma's row). */
export function RowName({ y, label, color = HUE.ink }: RowNameProps) {
  const nameTextY = y + 17;
  return (
    <Drawing.Text {...ROW_NAME_NAME_TEXT} y={nameTextY} fill={color}>
      {label}
    </Drawing.Text>
  );
}

const SUB = "₀₁₂₃₄₅₆₇₈₉";

const toSubscriptDigit = (digit: string) => SUB.charAt(Number(digit));
export const subscript = (number: number) => join(map(String(number), toSubscriptDigit), "");
