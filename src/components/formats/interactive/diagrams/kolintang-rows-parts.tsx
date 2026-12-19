import React from "react";
import { flatMap, map, range, round } from "lodash-es";
import { BEATS, BOOK, SONGS } from "@/components/assembly3d/sculpt-kolintang-example";
import { INK, NO_OUTLINE, washOf } from "./inks";

const WOOD = washOf(INK.gold, 18);

export const STRUCK = washOf(INK.gold, 70);

export const X0 = 14;

const Y0 = 10;

export const CW = 8.5;

export const CH = 6.6;

export const OMA_Y = Y0 + SONGS * CH + 6;

export const bx = (n: number) => round(X0 + (n - 1) * CW, 2);

export const by = (k: number) => round(Y0 + (k - 1) * CH, 2);

const NUM_LABEL = { textAnchor: "middle", fontWeight: "bold", stroke: NO_OUTLINE } as const;

export function Num({
  x,
  y,
  v,
  color = INK.soft,
  size = 3.6,
}: {
  readonly x: number;
  readonly y: number;
  readonly v: number | string;
  readonly color?: string;
  readonly size?: number;
}) {
  return (
    <text x={x} y={y} {...NUM_LABEL} fontSize={size} fill={color}>
      {v}
    </text>
  );
}

const FRAME = {
  trough: { x: X0 - 1.5, width: BEATS * CW + 1.5, height: CH - 0.6, rx: 1, fill: WOOD, stroke: INK.soft, strokeWidth: "0.7" },
  beatNumber: { y: Y0 - 2, size: 3.2 },
  songLabel: { x: X0 - 6, size: 3.2 },
  omaTrough: { x: X0 - 1.5, y: OMA_Y - 0.6, width: BEATS * CW + 1.5, height: CH, rx: 1, stroke: INK.secondary, strokeWidth: "1" },
  onward: {
    d: `M${X0 + BEATS * CW + 2} ${Y0 + 18} h4 M${X0 - 6} ${Y0 + SONGS * CH + 1.5} v2`,
    stroke: INK.soft,
    strokeWidth: "0.8",
    strokeDasharray: "1 1",
  },
} as const;

/** Step 1 · the stand: one resonator trough per song row, Oma Tine's trough in front, beat numbers on top. */
export function Frame() {
  const songBars = map(range(1, SONGS + 1), (k) => {
    const troughY = by(k) + 0.2;
    return <rect key={k} {...FRAME.trough} y={troughY} />;
  });
  const beatNumbers = map(range(1, BEATS + 1), (n) => {
    const beatNumberX = bx(n) + CW / 2 - 0.6;
    return <Num key={n} x={beatNumberX} {...FRAME.beatNumber} v={n} />;
  });
  const songLabels = map(range(1, SONGS + 1), (k) => {
    const songLabelKey = `s${k}`;
    const songLabel = { y: by(k) + 4.4, v: `s${k}` };
    return <Num key={songLabelKey} {...FRAME.songLabel} {...songLabel} />;
  });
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

const BARS_BAR = { width: CW - 1.6, height: CH - 2, rx: 0.8 } as const;

/** The bars of the song rows: plain (step 2), or light for a strike and dark for a rest (step 3 on). */
export function Bars({ isPainted, ring }: { readonly isPainted: boolean; readonly ring?: (k: number, n: number) => string | null }) {
  const bookBars = flatMap(range(1, SONGS + 1), (k) =>
    map(range(1, BEATS + 1), (n) => {
      const bit = BOOK[k - 1]?.[n - 1] ?? 0;
      const stroke = ring?.(k, n) ?? INK.soft;
      const barFill = isPainted && bit === 1 ? STRUCK : "none";
      const barStrokeWidth = stroke === INK.soft ? 0.6 : 1.3;
      const barKey = `${k}-${n}`;
      const bar = { x: bx(n) + 0.4, y: by(k) + 0.9 };
      return <rect key={barKey} {...bar} {...BARS_BAR} fill={barFill} stroke={stroke} strokeWidth={barStrokeWidth} />;
    }),
  );
  return <>{bookBars}</>;
}
