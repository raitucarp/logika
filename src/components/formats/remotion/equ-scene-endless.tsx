"use client";

import React from "react";
import { map, range, round } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { CellSvg, EQU_VIEW, HUE, signed } from "./equ-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const X0 = 150;
const STEP = 62;
const cellX = (i: number) => X0 + i * STEP;
/** Inaq Sinah's seating of guests 1, 2, 3, … on the two-way lane: 0, 1, −1, 2, −2, …. */
const lane = (n: number) => (n % 2 === 0 ? n / 2 : -(n - 1) / 2);

const CORD_SHAPE = { strokeWidth: "2.5" } as const;

function Cord({
  x1,
  y1,
  x2,
  y2,
  s,
  isGold = false,
}: {
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
  readonly s: number;
  readonly isGold?: boolean;
}) {
  if (s <= 0) return null;
  const cordColor = isGold ? HUE.gold : HUE.teal;
  const cord = { x1, y1: y1 + 15, x2: round(x1 + (x2 - x1) * s, 2), y2: round(y1 + 15 + (y2 - y1 - 30) * s, 2) };
  return <line {...cord} stroke={cordColor} {...CORD_SHAPE} />;
}

const ENDLESS_SCENE = {
  naturalCord: { y1: 62, y2: 134 },
  naturalCell: { y: 62 },
  evenCell: { y: 134 },
  crossingCord: { y1: 204, y2: 276, isGold: true },
  positiveCell: { y: 204 },
  integerCell: { y: 276 },
  naturalCaption: { x: 40, y: 68, fill: HUE.gold, fontSize: "16", fontWeight: "bold" },
  evenCaption: { x: 40, y: 140, fill: HUE.gold, fontSize: "16", fontWeight: "bold" },
  moreNaturals: { x: cellX(10), y: 68, fill: HUE.muted, fontSize: "20" },
  moreEvens: { x: cellX(10), y: 140, fill: HUE.muted, fontSize: "20" },
  partText: { x: 440, y: 176, textAnchor: "middle", fill: HUE.teal, fontSize: "17", fontWeight: "bold" },
  positiveCaption: { x: 40, y: 210, fill: HUE.gold, fontSize: "16", fontWeight: "bold" },
  integerCaption: { x: 40, y: 282, fill: HUE.gold, fontSize: "16", fontWeight: "bold" },
  morePositives: { x: cellX(9), y: 210, fill: HUE.muted, fontSize: "20" },
  moreBelow: { x: cellX(0) - 2, y: 282, fill: HUE.muted, fontSize: "20" },
  moreAbove: { x: cellX(9) + 30, y: 282, fill: HUE.muted, fontSize: "20" },
  integerText: { x: 440, y: 322, textAnchor: "middle", fill: HUE.gold, fontSize: "17", fontWeight: "bold" },
} as const;

/** ℕ above its own even half: n ↦ 2n leaves nothing over. */
function EvenNumbersRow({ frame, t }: ActProps) {
  const first = grow(frame, 0, 6);
  const naturalPairs = map(range(10), (n) => {
    const naturalTone = grow(frame, 10 + n * 4, 11 + n * 4) > 0 ? "teal" : "plain";
    const naturalCordS = grow(frame, 6 + n * 4, 10 + n * 4);
    const evenCellValue = String(2 * n);
    return (
      <g key={n}>
        <Cord x1={cellX(n)} {...ENDLESS_SCENE.naturalCord} x2={cellX(n)} s={naturalCordS} />
        <CellSvg x={cellX(n)} {...ENDLESS_SCENE.naturalCell} v={String(n)} />
        <CellSvg x={cellX(n)} {...ENDLESS_SCENE.evenCell} v={evenCellValue} tone={naturalTone} />
      </g>
    );
  });
  const partTextOpacity = grow(frame, 46, 52);
  return (
    <g opacity={first}>
      <text {...ENDLESS_SCENE.naturalCaption}>{t.natCaption}</text>
      <text {...ENDLESS_SCENE.evenCaption}>{t.evenCaption}</text>
      {naturalPairs}
      <text {...ENDLESS_SCENE.moreNaturals}>…</text>
      <text {...ENDLESS_SCENE.moreEvens}>…</text>
      <text {...ENDLESS_SCENE.partText} opacity={partTextOpacity}>
        {t.partLine}
      </text>
    </g>
  );
}

/** ℤ⁺ above ℤ: the cords cross over to reach both signs. */
function IntegersRow({ frame, t }: ActProps) {
  const second = grow(frame, 50, 56);
  const crossingCords = map(range(1, 10), (n) => {
    const s = grow(frame, 56 + n * 4, 60 + n * 4);
    const crossingCord = { x1: cellX(n - 1), x2: cellX(lane(n) + 5) };
    const positiveCellX = cellX(n - 1);
    return (
      <g key={n}>
        <Cord {...crossingCord} {...ENDLESS_SCENE.crossingCord} s={s} />
        <CellSvg x={positiveCellX} {...ENDLESS_SCENE.positiveCell} v={String(n)} />
      </g>
    );
  });
  const integerCells = map(range(-4, 5), (z) => {
    const turn = z > 0 ? 2 * z : 1 - 2 * z;
    const integerTone = grow(frame, 60 + turn * 4, 61 + turn * 4) > 0 ? "gold" : "plain";
    const integerCellX = cellX(z + 5);
    return <CellSvg key={z} x={integerCellX} {...ENDLESS_SCENE.integerCell} v={signed(z)} tone={integerTone} />;
  });
  const integerTextOpacity = grow(frame, 98, 104);
  return (
    <g opacity={second}>
      <text {...ENDLESS_SCENE.positiveCaption}>{t.posCaption}</text>
      <text {...ENDLESS_SCENE.integerCaption}>{t.intCaption}</text>
      {crossingCords}
      {integerCells}
      <text {...ENDLESS_SCENE.morePositives}>…</text>
      <text {...ENDLESS_SCENE.moreBelow}>…</text>
      <text {...ENDLESS_SCENE.moreAbove}>…</text>
      <text {...ENDLESS_SCENE.integerText} opacity={integerTextOpacity}>
        {t.intLine}
      </text>
    </g>
  );
}

/**
 * Babak 3: endless rows. Guest n takes even place 2n, so ℕ ≈ E although E is only part of ℕ; then guests
 * 1, 2, 3, … sit at 0, 1, −1, 2, −2, … on a lane running both ways, so ℤ⁺ ≈ ℤ.
 */
export function EndlessScene({ frame, t }: ActProps) {
  return (
    <svg viewBox={EQU_VIEW} style={FULL_SIZE}>
      <EvenNumbersRow frame={frame} t={t} />
      <IntegersRow frame={frame} t={t} />
    </svg>
  );
}
