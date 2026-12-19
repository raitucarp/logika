"use client";

import React from "react";
import { round } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { fill } from "@/components/formats/labs/inv-math";
import { NO_WATER, STRONG, STRONG_TWIN, writeNum, writePair } from "@/components/assembly3d/sculpt-kerinci-example";
import { GlassSvg, HUE, Line, MeasureRow, RAT_VIEW } from "./rat-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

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
  crossDown: { x1: LEFT + 40, y1: 66, x2: RIGHT - 70, y2: 102, stroke: HUE.teal, strokeWidth: "2.5", strokeDasharray: "6 5" },
  crossUp: { x1: LEFT + 30, y1: 102, x2: RIGHT - 90, y2: 66, stroke: HUE.gold, strokeWidth: "2.5", strokeDasharray: "6 5" },
  crossTop: { x: (LEFT + RIGHT) / 2, y: 150, color: HUE.teal, size: 18 },
  crossBottom: { x: (LEFT + RIGHT) / 2, y: 176, color: HUE.gold, size: 18 },
  sameText: { x: (LEFT + RIGHT) / 2, y: 300, color: HUE.ink, size: 19 },
  forbidPair: { x: FORBID, y: 28, text: writePair(NO_WATER), color: HUE.warn },
  forbidLeaves: { x: FORBID, y: 66, n: NO_WATER.a, kind: "leaf" },
  forbidGlass: { x: FORBID, y: 220, p: NO_WATER, fill: 0 },
  forbidCross: {
    d: `M${FORBID - 40} 140 L${FORBID + 40} 230 M${FORBID + 40} 140 L${FORBID - 40} 230`,
    stroke: HUE.warn,
    strokeWidth: "5",
    strokeLinecap: "round",
  },
  zeroText: { x: FORBID, y: 262, color: HUE.warn, size: 16 },
} as const;

/**
 * Babak 1: two blends, one strength. Nek Saniah measures ⟨3, 2⟩, Rido measures ⟨6, 4⟩; both glasses pour the
 * same colour. The cross check 3 × 4 = 12 = 2 × 6 says why; and ⟨3, 0⟩, leaves with no water, is no blend at all.
 */
export function RatioScene({ frame, t }: ActProps) {
  const pour = grow(frame, 34, 54);
  const cross = grow(frame, 56, 70);
  const same = grow(frame, 72, 82);
  const forbid = grow(frame, 86, 98);
  const p = STRONG;
  const q = STRONG_TWIN;
  const firstGroupOpacity = grow(frame, 2, 10);
  const firstLeavesShow = grow(frame, 4, 20);
  const firstWaterShow = grow(frame, 10, 24);
  const secondGroupOpacity = grow(frame, 14, 22);
  const secondLeavesShow = grow(frame, 16, 32);
  const secondWaterShow = grow(frame, 22, 34);
  const crossGroupOpacity = round(cross, 2);
  const forbidGroupOpacity = round(forbid, 2);
  return (
    <svg viewBox={RAT_VIEW} style={FULL_SIZE}>
      <g opacity={firstGroupOpacity}>
        <Line {...RATIO_SCENE.firstTitle} text={fill(t.blenderOne, { pair: writePair(p) })} />
        <MeasureRow {...RATIO_SCENE.firstLeaves} n={p.a} show={firstLeavesShow} />
        <MeasureRow {...RATIO_SCENE.firstWater} n={p.b} show={firstWaterShow} />
        <GlassSvg {...RATIO_SCENE.firstGlass} p={p} fill={pour} />
      </g>
      <g opacity={secondGroupOpacity}>
        <Line {...RATIO_SCENE.secondTitle} text={fill(t.blenderTwo, { pair: writePair(q) })} />
        <MeasureRow {...RATIO_SCENE.secondLeaves} n={q.a} show={secondLeavesShow} />
        <MeasureRow {...RATIO_SCENE.secondWater} n={q.b} show={secondWaterShow} />
        <GlassSvg {...RATIO_SCENE.secondGlass} p={q} fill={pour} />
      </g>
      <g opacity={crossGroupOpacity}>
        <line {...RATIO_SCENE.crossDown} />
        <line {...RATIO_SCENE.crossUp} />
        <Line {...RATIO_SCENE.crossTop} text={fill(t.crossLine, { a: writeNum(p.a), d: writeNum(q.b), ad: writeNum(p.a * q.b) })} />
        <Line {...RATIO_SCENE.crossBottom} text={fill(t.crossLine, { a: writeNum(p.b), d: writeNum(q.a), ad: writeNum(p.b * q.a) })} />
      </g>
      <Line {...RATIO_SCENE.sameText} text={fill(t.sameLine, { p: writePair(p), q: writePair(q) })} opacity={same} />
      <g opacity={forbidGroupOpacity}>
        <Line {...RATIO_SCENE.forbidPair} />
        <MeasureRow {...RATIO_SCENE.forbidLeaves} />
        <GlassSvg {...RATIO_SCENE.forbidGlass} />
        <path {...RATIO_SCENE.forbidCross} />
        <Line {...RATIO_SCENE.zeroText} text={t.zeroLine} />
      </g>
    </svg>
  );
}
