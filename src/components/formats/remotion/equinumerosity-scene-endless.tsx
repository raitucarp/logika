"use client";

import React from "react";
import { map, range, round } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { CellSvg, EQUINUMEROSITY_VIEW, HUE, signed } from "./equinumerosity-scene-kit";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

const X0 = 150;
const STEP = 62;
const cellX = (index: number) => X0 + index * STEP;
/** Inaq Sinah's seating of guests 1, 2, 3, … on the two-way lane: 0, 1, −1, 2, −2, …. */
const lane = (guestNumber: number) => (guestNumber % 2 === 0 ? guestNumber / 2 : -(guestNumber - 1) / 2);

const CORD_SHAPE = { strokeWidth: "2.5" } as const;

interface CordProps {
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
  readonly progress: number;
  readonly isGold?: boolean;
}

function Cord({ x1, y1, x2, y2, progress, isGold = false }: CordProps) {
  if (progress <= 0) return null;
  const cordColor = isGold ? HUE.gold : HUE.teal;
  const cord = {
    x1,
    y1: y1 + 15,
    x2: round(x1 + (x2 - x1) * progress, 2),
    y2: round(y1 + 15 + (y2 - y1 - 30) * progress, 2),
  };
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
function EvenNumbersRow({ frame, labels }: ActionProps) {
  const first = grow(frame, 0, 6);
  const renderNaturalPair = (index: number) => {
    const naturalTone = grow(frame, 10 + index * 4, 11 + index * 4) > 0 ? "teal" : "plain";
    const naturalCordProgress = grow(frame, 6 + index * 4, 10 + index * 4);
    const evenCellValue = String(2 * index);
    return (
      <g key={index}>
        <Cord x1={cellX(index)} {...ENDLESS_SCENE.naturalCord} x2={cellX(index)} progress={naturalCordProgress} />
        <CellSvg x={cellX(index)} {...ENDLESS_SCENE.naturalCell} label={String(index)} />
        <CellSvg x={cellX(index)} {...ENDLESS_SCENE.evenCell} label={evenCellValue} tone={naturalTone} />
      </g>
    );
  };
  const naturalPairs = map(range(10), renderNaturalPair);
  const partTextOpacity = grow(frame, 46, 52);
  return (
    <g opacity={first}>
      <text {...ENDLESS_SCENE.naturalCaption}>{labels.natCaption}</text>
      <text {...ENDLESS_SCENE.evenCaption}>{labels.evenCaption}</text>
      {naturalPairs}
      <text {...ENDLESS_SCENE.moreNaturals}>…</text>
      <text {...ENDLESS_SCENE.moreEvens}>…</text>
      <text {...ENDLESS_SCENE.partText} opacity={partTextOpacity}>
        {labels.partLine}
      </text>
    </g>
  );
}

/** ℤ⁺ above ℤ: the cords cross over to reach both signs. */
function IntegersRow({ frame, labels }: ActionProps) {
  const second = grow(frame, 50, 56);
  const renderCrossingCord = (index: number) => {
    const progress = grow(frame, 56 + index * 4, 60 + index * 4);
    const crossingCord = { x1: cellX(index - 1), x2: cellX(lane(index) + 5) };
    const positiveCellX = cellX(index - 1);
    return (
      <g key={index}>
        <Cord {...crossingCord} {...ENDLESS_SCENE.crossingCord} progress={progress} />
        <CellSvg x={positiveCellX} {...ENDLESS_SCENE.positiveCell} label={String(index)} />
      </g>
    );
  };
  const crossingCords = map(range(1, 10), renderCrossingCord);
  const renderIntegerCell = (z: number) => {
    const turn = z > 0 ? 2 * z : 1 - 2 * z;
    const integerTone = grow(frame, 60 + turn * 4, 61 + turn * 4) > 0 ? "gold" : "plain";
    const integerCellX = cellX(z + 5);
    return <CellSvg key={z} x={integerCellX} {...ENDLESS_SCENE.integerCell} label={signed(z)} tone={integerTone} />;
  };
  const integerCells = map(range(-4, 5), renderIntegerCell);
  const integerTextOpacity = grow(frame, 98, 104);
  return (
    <g opacity={second}>
      <text {...ENDLESS_SCENE.positiveCaption}>{labels.posCaption}</text>
      <text {...ENDLESS_SCENE.integerCaption}>{labels.intCaption}</text>
      {crossingCords}
      {integerCells}
      <text {...ENDLESS_SCENE.morePositives}>…</text>
      <text {...ENDLESS_SCENE.moreBelow}>…</text>
      <text {...ENDLESS_SCENE.moreAbove}>…</text>
      <text {...ENDLESS_SCENE.integerText} opacity={integerTextOpacity}>
        {labels.intLine}
      </text>
    </g>
  );
}

/**
 * Babak 3: endless rows. Guest n takes even place 2n, so ℕ ≈ E although E is only part of ℕ; then guests
 * 1, 2, 3, … sit at 0, 1, −1, 2, −2, … on a lane running both ways, so ℤ⁺ ≈ ℤ.
 */
export function EndlessScene({ frame, labels }: ActionProps) {
  return (
    <Drawing.Canvas viewBox={EQUINUMEROSITY_VIEW} style={FULL_SIZE}>
      <EvenNumbersRow frame={frame} labels={labels} />
      <IntegersRow frame={frame} labels={labels} />
    </Drawing.Canvas>
  );
}
