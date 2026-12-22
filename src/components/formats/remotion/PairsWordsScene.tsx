"use client";

import React from "react";
import { interpolate } from "remotion";
import { map, split } from "lodash-es";
import { FULL_SIZE, type StageLabels, STAGE_INK } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

const CORAL = STAGE_INK.coral;
const TEAL = STAGE_INK.teal;
const GOLD = STAGE_INK.gold;
const TILE_COLORS = [CORAL, TEAL, GOLD];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const PAIRS_WORDS_SCENE = {
  tileBox: { x: "-34", y: "-34", width: "68", height: "68", rx: "16" },
  tileText: { y: "12", textAnchor: "middle", fill: "#fff", fontSize: "36", fontWeight: "bold" },
  innerFrame: { y: "46", height: "92", rx: "22", fill: "none", stroke: CORAL, strokeWidth: "3" },
  outerFrame: { y: "34", height: "116", rx: "28", fill: "none", stroke: GOLD, strokeWidth: "3" },
  lengthText: { x: "150", fill: GOLD, fontSize: "15", fontWeight: "bold" },
  wordsText: { x: "270", fill: "#F6F0E4", fontSize: "17" },
  canvas: { viewBox: "0 0 860 330", style: FULL_SIZE },
  titleText: { x: "80", y: "40", fill: GOLD, fontSize: "16", fontWeight: "bold" },
  nestedText: { x: "430", y: "182", textAnchor: "middle", fill: "#F6F0E4", fontSize: "22", fontWeight: "bold" },
} as const;

interface LetterTilesProps {
  readonly letters: string[];
  readonly tileX: (index: number) => number;
}

/** The letters of the word. */
function LetterTiles({ letters, tileX }: LetterTilesProps) {
  const renderLetterTile = (letter: string, index: number) => {
    const tileKey = `${letter}-${index}`;
    const tileTransform = `translate(${tileX(index)}, 92)`;
    return (
      <g key={tileKey} transform={tileTransform}>
        <rect {...PAIRS_WORDS_SCENE.tileBox} fill={TILE_COLORS[index % TILE_COLORS.length]} />
        <text {...PAIRS_WORDS_SCENE.tileText}>{letter}</text>
      </g>
    );
  };
  const letterTiles = map(letters, renderLetterTile);
  return <>{letterTiles}</>;
}

interface LengthRowsProps {
  readonly frame: number;
  readonly ladder: string[];
  readonly labels: StageLabels;
}

/** The words of each length, row by row. */
function LengthRows({ frame, ladder, labels }: LengthRowsProps) {
  const rowsShown = Math.max(0, Math.floor((frame - 58) / 9));
  const renderLengthRow = (row: string, index: number) => {
    const rowOpacity = index < rowsShown ? 1 : 0.12;
    const lengthTextY = 220 + index * 27;
    const wordsTextY = 220 + index * 27;
    return (
      <g key={row} opacity={rowOpacity}>
        <text {...PAIRS_WORDS_SCENE.lengthText} y={lengthTextY}>{`${labels.lengthPrefix ?? ""} ${index}`}</text>
        <text {...PAIRS_WORDS_SCENE.wordsText} y={wordsTextY}>
          {row}
        </text>
      </g>
    );
  };
  const lengthRows = map(ladder, renderLengthRow);
  return <>{lengthRows}</>;
}

interface PairsWordsSceneProps {
  readonly frame: number;
  readonly labels: StageLabels;
  readonly ladder: string[];
}

/** Babak 3: the word "bac" is the triple ⟨b, a, c⟩ = ⟨⟨b, a⟩, c⟩; then A* is listed length by length. */
export function PairsWordsScene({ frame, labels, ladder }: PairsWordsSceneProps) {
  const letters = split(labels.word ?? "", "");
  const inner = interpolate(frame, [18, 38], [0, 1], clamp);
  const outer = interpolate(frame, [44, 64], [0, 1], clamp);

  const tileX = (index: number) => 430 + (index - (letters.length - 1) / 2) * 92;

  const innerFrame = { x: tileX(0) - 46, width: tileX(1) - tileX(0) + 92 };
  const pairFrame =
    letters.length >= 2 ? (
      <Drawing.Rectangle {...innerFrame} {...PAIRS_WORDS_SCENE.innerFrame} opacity={inner} />
    ) : null;
  const outerFrame = { x: tileX(0) - 58, width: tileX(2) - tileX(0) + 116 };
  const tripleFrame =
    letters.length >= 3 ? (
      <Drawing.Rectangle {...outerFrame} {...PAIRS_WORDS_SCENE.outerFrame} opacity={outer} />
    ) : null;

  return (
    <Drawing.Canvas {...PAIRS_WORDS_SCENE.canvas}>
      <Drawing.Text {...PAIRS_WORDS_SCENE.titleText}>{labels.wordTitle}</Drawing.Text>
      <LetterTiles letters={letters} tileX={tileX} />
      {pairFrame}
      {tripleFrame}
      <Drawing.Text {...PAIRS_WORDS_SCENE.nestedText} opacity={outer}>
        {labels.nestedReading}
      </Drawing.Text>

      <LengthRows frame={frame} ladder={ladder} labels={labels} />
    </Drawing.Canvas>
  );
}
