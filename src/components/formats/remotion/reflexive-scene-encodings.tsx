"use client";

import React from "react";
import { interpolate } from "remotion";
import {
  Chip,
  CLAMP,
  CORAL,
  CREAM,
  GOLD,
  Label,
  Stamp,
  STAGE,
  TEAL,
  type ReflexiveSceneProps,
} from "./reflexive-scene-parts";
import * as Drawing from "@/components/ui/Drawing";

const PAIR_BOX = {
  pairFrame: { x: "0", y: "0", width: "240", height: "118", rx: "22", fill: "rgba(15,23,42,0.6)", strokeWidth: "3" },
  loneBox: { x: "20", y: "28", width: "70", height: "62", rx: "14", fill: "none", stroke: GOLD, strokeWidth: "2.5" },
  loneText: { x: "55", y: "70", textAnchor: "middle", fill: CREAM, fontSize: "28", fontWeight: "bold" },
  bothBox: { x: "108", y: "28", width: "112", height: "62", rx: "14", fill: "none", stroke: GOLD, strokeWidth: "2.5" },
  bothText: { x: "164", y: "70", textAnchor: "middle", fill: CREAM, fontSize: "28", fontWeight: "bold" },
} as const;

interface PairBoxProps {
  readonly centerX: number;
  readonly lone: string;
  readonly both: string;
  readonly color: string;
  readonly reveal: number;
}

/** Outer box = the pair; the small box holds the lone entry, the wide box holds both. */
function PairBox({ centerX, lone, both, color, reveal }: PairBoxProps) {
  const pairGroupTransform = `translate(${centerX - 120}, 72)`;
  return (
    <g opacity={reveal} transform={pairGroupTransform}>
      <rect {...PAIR_BOX.pairFrame} stroke={color} />
      <rect {...PAIR_BOX.loneBox} />
      <text {...PAIR_BOX.loneText}>{lone}</text>
      <rect {...PAIR_BOX.bothBox} />
      <text {...PAIR_BOX.bothText}>{both}</text>
    </g>
  );
}

const OVERLAY_STYLE: React.CSSProperties = { position: "absolute", inset: 0, width: 860, height: 330 };

const TWO_ENCODINGS_SCENE = {
  overlay: { viewBox: "0 0 860 330", style: OVERLAY_STYLE },
  firstBox: { centerX: 215, color: CORAL },
  secondBox: { centerX: 645, color: TEAL },
  firstArrow: { d: "M215 224 Q236 262 370 268", stroke: CORAL, strokeWidth: "3", fill: "none", strokeDasharray: "260" },
  secondArrow: { d: "M645 224 Q624 262 490 268", stroke: TEAL, strokeWidth: "3", fill: "none", strokeDasharray: "260" },
  firstChip: { x: 215, y: 34, color: CORAL, size: 20 },
  secondChip: { x: 645, y: 34, color: TEAL, size: 20 },
  firstRule: { x: 215, y: 200, color: CORAL, size: 15 },
  secondRule: { x: 645, y: 200, color: TEAL, size: 15 },
  readingChip: { x: 430, y: 268, color: GOLD, size: 26 },
  verdictStamp: { x: 430, y: 130 },
} as const;

/** Babak 1: ⟨1, 2⟩ and ‖1, 2‖ are different sets, yet both are read as 1 < 2. */
export function TwoEncodingsScene({ frame, labels }: ReflexiveSceneProps) {
  const first = labels.first ?? "";
  const second = labels.second ?? "";
  const both = `${first}, ${second}`;
  const boxes = interpolate(frame, [4, 26], [0, 1], CLAMP);
  const arrows = interpolate(frame, [32, 54], [0, 1], CLAMP);
  const reading = interpolate(frame, [52, 64], [0, 1], CLAMP);
  const stamp = interpolate(frame, [74, 90], [0, 1], CLAMP);
  const dash = 260 * (1 - arrows);

  const firstChipText = labels.pairR ?? "";
  const secondChipText = labels.pairS ?? "";
  const firstRuleText = labels.ruleR ?? "";
  const secondRuleText = labels.ruleS ?? "";
  const readingChipText = labels.reading ?? "";
  const verdictStampText = labels.verdict ?? "";
  return (
    <Drawing.Panel style={STAGE}>
      <Drawing.Canvas {...TWO_ENCODINGS_SCENE.overlay}>
        <PairBox {...TWO_ENCODINGS_SCENE.firstBox} lone={first} both={both} reveal={boxes} />
        <PairBox {...TWO_ENCODINGS_SCENE.secondBox} lone={second} both={both} reveal={boxes} />
        <Drawing.Path {...TWO_ENCODINGS_SCENE.firstArrow} strokeDashoffset={dash} />
        <Drawing.Path {...TWO_ENCODINGS_SCENE.secondArrow} strokeDashoffset={dash} />
      </Drawing.Canvas>
      <Chip text={firstChipText} {...TWO_ENCODINGS_SCENE.firstChip} opacity={boxes} />
      <Chip text={secondChipText} {...TWO_ENCODINGS_SCENE.secondChip} opacity={boxes} />
      <Label text={firstRuleText} {...TWO_ENCODINGS_SCENE.firstRule} />
      <Label text={secondRuleText} {...TWO_ENCODINGS_SCENE.secondRule} />
      <Chip text={readingChipText} {...TWO_ENCODINGS_SCENE.readingChip} opacity={reading} />
      <Stamp text={verdictStampText} {...TWO_ENCODINGS_SCENE.verdictStamp} amount={stamp} />
    </Drawing.Panel>
  );
}
