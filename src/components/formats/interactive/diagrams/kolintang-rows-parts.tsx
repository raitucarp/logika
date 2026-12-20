import React from "react";
import { flatMap, map, range, round } from "lodash-es";
import { BEATS, BOOK, SONGS } from "@/components/assembly3d/sculpt-kolintang-example";
import { INK, NO_OUTLINE, washOf } from "./inks";

const WOOD = washOf(INK.gold, 18);

export const STRUCK = washOf(INK.gold, 70);

export const X0 = 14;

const Y0 = 10;

export const cellWidth = 8.5;

export const cellHeight = 6.6;

export const OMA_Y = Y0 + SONGS * cellHeight + 6;

export const boxX = (beat: number) => round(X0 + (beat - 1) * cellWidth, 2);

export const by = (song: number) => round(Y0 + (song - 1) * cellHeight, 2);

const NUMBER_LABEL = { textAnchor: "middle", fontWeight: "bold", stroke: NO_OUTLINE } as const;

interface NumberProps {
  readonly x: number;
  readonly y: number;
  readonly content: number | string;
  readonly color?: string;
  readonly size?: number;
}

export function Number({ x, y, content, color = INK.soft, size = 3.6 }: NumberProps) {
  return (
    <text x={x} y={y} {...NUMBER_LABEL} fontSize={size} fill={color}>
      {content}
    </text>
  );
}

const FRAME = {
  trough: {
    x: X0 - 1.5,
    width: BEATS * cellWidth + 1.5,
    height: cellHeight - 0.6,
    rx: 1,
    fill: WOOD,
    stroke: INK.soft,
    strokeWidth: "0.7",
  },
  beatNumber: { y: Y0 - 2, size: 3.2 },
  songLabel: { x: X0 - 6, size: 3.2 },
  omaTrough: {
    x: X0 - 1.5,
    y: OMA_Y - 0.6,
    width: BEATS * cellWidth + 1.5,
    height: cellHeight,
    rx: 1,
    stroke: INK.secondary,
    strokeWidth: "1",
  },
  onward: {
    d: `M${X0 + BEATS * cellWidth + 2} ${Y0 + 18} h4 M${X0 - 6} ${Y0 + SONGS * cellHeight + 1.5} v2`,
    stroke: INK.soft,
    strokeWidth: "0.8",
    strokeDasharray: "1 1",
  },
} as const;

const renderSongBar = (song: number) => {
  const troughY = by(song) + 0.2;
  return <rect key={song} {...FRAME.trough} y={troughY} />;
};
const renderBeatNumber = (beat: number) => {
  const beatNumberX = boxX(beat) + cellWidth / 2 - 0.6;
  return <Number key={beat} x={beatNumberX} {...FRAME.beatNumber} content={beat} />;
};
const renderSongLabel = (song: number) => {
  const songLabelKey = `s${song}`;
  const songLabel = { y: by(song) + 4.4, content: `s${song}` };
  return <Number key={songLabelKey} {...FRAME.songLabel} {...songLabel} />;
};

/** Step 1 · the stand: one resonator trough per song row, Oma Tine's trough in front, beat numbers on top. */
export function Frame() {
  const songBars = map(range(1, SONGS + 1), renderSongBar);
  const beatNumbers = map(range(1, BEATS + 1), renderBeatNumber);
  const songLabels = map(range(1, SONGS + 1), renderSongLabel);
  return (
    <>
      {songBars}
      <rect {...FRAME.omaTrough} />
      {beatNumbers}
      {songLabels}
      <path {...FRAME.onward} />
    </>
  );
}

const BARS_BAR = { width: cellWidth - 1.6, height: cellHeight - 2, rx: 0.8 } as const;

interface BarsProps {
  readonly isPainted: boolean;
  readonly ring?: (song: number, beat: number) => string | null;
}

/** The bars of the song rows: plain (step 2), or light for a strike and dark for a rest (step 3 on). */
export function Bars({ isPainted, ring }: BarsProps) {
  const createBookBar = (song: number) => {
    const renderBeat = (beat: number) => {
      const bit = BOOK[song - 1]?.[beat - 1] ?? 0;
      const stroke = ring?.(song, beat) ?? INK.soft;
      const barFill = isPainted && bit === 1 ? STRUCK : "none";
      const barStrokeWidth = stroke === INK.soft ? 0.6 : 1.3;
      const barKey = `${song}-${beat}`;
      const bar = { x: boxX(beat) + 0.4, y: by(song) + 0.9 };
      return <rect key={barKey} {...bar} {...BARS_BAR} fill={barFill} stroke={stroke} strokeWidth={barStrokeWidth} />;
    };
    return map(range(1, BEATS + 1), renderBeat);
  };
  const bookBars = flatMap(range(1, SONGS + 1), createBookBar);
  return <>{bookBars}</>;
}
