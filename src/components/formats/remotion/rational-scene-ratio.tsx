"use client";

import React from "react";
import { round } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { fill } from "@/components/formats/labs/inverse-math-text";
import { NO_WATER, STRONG, STRONG_TWIN, writeNumber, writePair } from "@/components/assembly3d/sculpt-kerinci-example";
import { GlassSvg, HUE, Line, MeasureRow, RATIONAL_VIEW } from "./rational-scene-kit";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

const LEFT = 170;
const RIGHT = 520;
const FORBID = 770;

const RATIO_SCENE = {
  firstTitle: { x: LEFT, y: 28, color: HUE.gold },
  firstLeaves: { x: LEFT, y: 66, kind: "leaf" },
  firstWater: { x: LEFT, y: 102, kind: "water" },
  firstGlass: { x: LEFT, y: 220 },
  secondTitle: { x: RIGHT, y: 28, color: HUE.gold },
  secondLeaves: { x: RIGHT, y: 66, kind: "leaf" },
  secondWater: { x: RIGHT, y: 102, kind: "water" },
  secondGlass: { x: RIGHT, y: 220 },
  crossDown: {
    x1: LEFT + 40,
    y1: 66,
    x2: RIGHT - 70,
    y2: 102,
    stroke: HUE.teal,
    strokeWidth: "2.5",
    strokeDasharray: "6 5",
  },
  crossUp: {
    x1: LEFT + 30,
    y1: 102,
    x2: RIGHT - 90,
    y2: 66,
    stroke: HUE.gold,
    strokeWidth: "2.5",
    strokeDasharray: "6 5",
  },
  crossTop: { x: (LEFT + RIGHT) / 2, y: 150, color: HUE.teal, size: 18 },
  crossBottom: { x: (LEFT + RIGHT) / 2, y: 176, color: HUE.gold, size: 18 },
  sameText: { x: (LEFT + RIGHT) / 2, y: 300, color: HUE.ink, size: 19 },
  forbidPair: { x: FORBID, y: 28, text: writePair(NO_WATER), color: HUE.warn },
  forbidLeaves: { x: FORBID, y: 66, measureCount: NO_WATER.numerator, kind: "leaf" },
  forbidGlass: { x: FORBID, y: 220, pair: NO_WATER, fill: 0 },
  forbidCross: {
    d: `M${FORBID - 40} 140 L${FORBID + 40} 230 M${FORBID + 40} 140 L${FORBID - 40} 230`,
    stroke: HUE.warn,
    strokeWidth: "5",
    strokeLinecap: "round",
  },
  zeroText: { x: FORBID, y: 262, color: HUE.warn, size: 16 },
} as const;

interface ForbiddenBlendProps {
  opacity: number;
  zeroLine: string;
}

/** Leaves with no water: crossed out, because it is no blend at all. */
function ForbiddenBlend({ opacity, zeroLine }: ForbiddenBlendProps) {
  return (
    <g opacity={opacity}>
      <Line {...RATIO_SCENE.forbidPair} />
      <MeasureRow {...RATIO_SCENE.forbidLeaves} />
      <GlassSvg {...RATIO_SCENE.forbidGlass} />
      <path {...RATIO_SCENE.forbidCross} />
      <Line {...RATIO_SCENE.zeroText} text={zeroLine} />
    </g>
  );
}

/**
 * Babak 1: two blends, one strength. Nek Saniah measures ⟨3, 2⟩, Rido measures ⟨6, 4⟩; both glasses pour the
 * same colour. The cross check 3 × 4 = 12 = 2 × 6 says why; and ⟨3, 0⟩, leaves with no water, is no blend at all.
 */
export function RatioScene({ frame, labels }: ActionProps) {
  const pour = grow(frame, 34, 54);
  const cross = grow(frame, 56, 70);
  const same = grow(frame, 72, 82);
  const forbid = grow(frame, 86, 98);
  const firstPair = STRONG;
  const secondPair = STRONG_TWIN;
  const firstGroupOpacity = grow(frame, 2, 10);
  const firstLeavesShow = grow(frame, 4, 20);
  const firstWaterShow = grow(frame, 10, 24);
  const secondGroupOpacity = grow(frame, 14, 22);
  const secondLeavesShow = grow(frame, 16, 32);
  const secondWaterShow = grow(frame, 22, 34);
  const crossGroupOpacity = round(cross, 2);
  const forbidGroupOpacity = round(forbid, 2);
  return (
    <Drawing.Canvas viewBox={RATIONAL_VIEW} style={FULL_SIZE}>
      <Drawing.Group opacity={firstGroupOpacity}>
        <Line {...RATIO_SCENE.firstTitle} text={fill(labels.blenderOne, { pair: writePair(firstPair) })} />
        <MeasureRow {...RATIO_SCENE.firstLeaves} measureCount={firstPair.numerator} show={firstLeavesShow} />
        <MeasureRow {...RATIO_SCENE.firstWater} measureCount={firstPair.denominator} show={firstWaterShow} />
        <GlassSvg {...RATIO_SCENE.firstGlass} pair={firstPair} fill={pour} />
      </Drawing.Group>
      <Drawing.Group opacity={secondGroupOpacity}>
        <Line {...RATIO_SCENE.secondTitle} text={fill(labels.blenderTwo, { pair: writePair(secondPair) })} />
        <MeasureRow {...RATIO_SCENE.secondLeaves} measureCount={secondPair.numerator} show={secondLeavesShow} />
        <MeasureRow {...RATIO_SCENE.secondWater} measureCount={secondPair.denominator} show={secondWaterShow} />
        <GlassSvg {...RATIO_SCENE.secondGlass} pair={secondPair} fill={pour} />
      </Drawing.Group>
      <Drawing.Group opacity={crossGroupOpacity}>
        <Drawing.Line {...RATIO_SCENE.crossDown} />
        <Drawing.Line {...RATIO_SCENE.crossUp} />
        <Line
          {...RATIO_SCENE.crossTop}
          text={fill(labels.crossLine, {
            a: writeNumber(firstPair.numerator),
            d: writeNumber(secondPair.denominator),
            ad: writeNumber(firstPair.numerator * secondPair.denominator),
          })}
        />
        <Line
          {...RATIO_SCENE.crossBottom}
          text={fill(labels.crossLine, {
            a: writeNumber(firstPair.denominator),
            d: writeNumber(secondPair.numerator),
            ad: writeNumber(firstPair.denominator * secondPair.numerator),
          })}
        />
      </Drawing.Group>
      <Line
        {...RATIO_SCENE.sameText}
        text={fill(labels.sameLine, { p: writePair(firstPair), q: writePair(secondPair) })}
        opacity={same}
      />
      <ForbiddenBlend opacity={forbidGroupOpacity} zeroLine={labels.zeroLine} />
    </Drawing.Canvas>
  );
}
