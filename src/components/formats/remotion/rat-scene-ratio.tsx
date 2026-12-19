"use client";

import React from "react";
import { round } from "lodash-es";
import { grow } from "./prop-scene-kit";
import { fill } from "@/components/formats/labs/inv-math";
import { NO_WATER, STRONG, STRONG_TWIN, writeNum, writePair } from "@/components/assembly3d/sculpt-kerinci-example";
import { GlassSvg, HUE, Line, MeasureRow, RAT_VIEW } from "./rat-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const LEFT = 170;
const RIGHT = 520;
const FORBID = 770;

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
  return (
    <svg viewBox={RAT_VIEW} style={FULL_SIZE}>
      <g opacity={grow(frame, 2, 10)}>
        <Line x={LEFT} y={28} text={fill(t.blenderOne, { pair: writePair(p) })} color={HUE.gold} />
        <MeasureRow x={LEFT} y={66} n={p.a} kind="leaf" show={grow(frame, 4, 20)} />
        <MeasureRow x={LEFT} y={102} n={p.b} kind="water" show={grow(frame, 10, 24)} />
        <GlassSvg x={LEFT} y={220} p={p} fill={pour} />
      </g>
      <g opacity={grow(frame, 14, 22)}>
        <Line x={RIGHT} y={28} text={fill(t.blenderTwo, { pair: writePair(q) })} color={HUE.gold} />
        <MeasureRow x={RIGHT} y={66} n={q.a} kind="leaf" show={grow(frame, 16, 32)} />
        <MeasureRow x={RIGHT} y={102} n={q.b} kind="water" show={grow(frame, 22, 34)} />
        <GlassSvg x={RIGHT} y={220} p={q} fill={pour} />
      </g>
      <g opacity={round(cross, 2)}>
        <line x1={LEFT + 40} y1={66} x2={RIGHT - 70} y2={102} stroke={HUE.teal} strokeWidth="2.5" strokeDasharray="6 5" />
        <line x1={LEFT + 30} y1={102} x2={RIGHT - 90} y2={66} stroke={HUE.gold} strokeWidth="2.5" strokeDasharray="6 5" />
        <Line x={(LEFT + RIGHT) / 2} y={150} text={fill(t.crossLine, { a: writeNum(p.a), d: writeNum(q.b), ad: writeNum(p.a * q.b) })} color={HUE.teal} size={18} />
        <Line x={(LEFT + RIGHT) / 2} y={176} text={fill(t.crossLine, { a: writeNum(p.b), d: writeNum(q.a), ad: writeNum(p.b * q.a) })} color={HUE.gold} size={18} />
      </g>
      <Line x={(LEFT + RIGHT) / 2} y={300} text={fill(t.sameLine, { p: writePair(p), q: writePair(q) })} color={HUE.ink} size={19} opacity={same} />
      <g opacity={round(forbid, 2)}>
        <Line x={FORBID} y={28} text={writePair(NO_WATER)} color={HUE.warn} />
        <MeasureRow x={FORBID} y={66} n={NO_WATER.a} kind="leaf" />
        <GlassSvg x={FORBID} y={220} p={NO_WATER} fill={0} />
        <path d={`M${FORBID - 40} 140 L${FORBID + 40} 230 M${FORBID + 40} 140 L${FORBID - 40} 230`} stroke={HUE.warn} strokeWidth="5" strokeLinecap="round" />
        <Line x={FORBID} y={262} text={t.zeroLine} color={HUE.warn} size={16} />
      </g>
    </svg>
  );
}
