"use client";

import React from "react";
import { clamp, floor, map } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { fill } from "@/components/formats/labs/inv-math";
import { TWO, nextUp, sq, sub, writeBig } from "@/components/formats/labs/fld-sqrt";
import { SQRT_LADDER } from "@/components/assembly3d/sculpt-sandeq-example";
import { FLD_VIEW, HUE, Line } from "./fld-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const MAST_X = 210;
const RUNG_Y = (k: number) => 292 - k * 44;
const TOP_Y = 30;
const RIGHT_X = 470;
/** Frame at which rung k appears. */
const RUNG_AT = (k: number) => 8 + k * 14;

const LADDER_SCENE = {
  rung: { x1: MAST_X - 44, x2: MAST_X + 44, stroke: HUE.sea, strokeWidth: "4", strokeLinecap: "round" },
  rungText: { x: MAST_X - 56, color: HUE.ink, size: 16, anchor: "end" },
  gapText: { x: MAST_X + 56, color: HUE.muted, size: 15, anchor: "start" },
  mast: { x1: MAST_X, y1: 318, x2: MAST_X, y2: TOP_Y + 18, stroke: HUE.sand, strokeWidth: "5", strokeLinecap: "round" },
  rope: { x1: MAST_X, y1: TOP_Y + 14, x2: MAST_X, y2: TOP_Y - 6, stroke: HUE.gold, strokeWidth: "3", strokeDasharray: "4 4" },
  ring: { cx: MAST_X, cy: TOP_Y - 8, r: 6, fill: "none", stroke: HUE.gold, strokeWidth: "2.5" },
  topText: { x: MAST_X + 18, y: TOP_Y - 2, color: HUE.gold, size: 16, anchor: "start" },
  setText: { x: RIGHT_X, y: 70, color: HUE.sea, size: 17, anchor: "start" },
  nextText: { x: RIGHT_X, y: 112, color: HUE.gold, size: 17, anchor: "start" },
  stepText: { x: RIGHT_X, y: 156, color: HUE.ink, size: 17, anchor: "start" },
  checkText: { x: RIGHT_X, y: 188, color: HUE.ok, size: 16, anchor: "start" },
  noTopText: { x: RIGHT_X, y: 262, color: HUE.sand, size: 17, anchor: "start" },
} as const;

/**
 * Babak 3: the cut for √2 has no top. A rope ladder climbs the sandeq's mast towards a mark that is not a fraction:
 * each rung is a member p of {p : p < 0 or p² < 2}, and the source's step q = (2p + 2)/(p + 2) always gives the
 * next rung, larger and still with q² < 2 (2 − p² shrinks: 1, 2/9, 1/25, 2/289, …), so no rung is the highest.
 */
export function LadderScene({ frame, t }: ActProps) {
  const shown = clamp(floor((frame - 8) / 14) + 1, 0, SQRT_LADDER.length);
  const current = SQRT_LADDER[clamp(shown - 1, 0, SQRT_LADDER.length - 2)];
  const q = nextUp(current);
  const slots = { p: writeBig(current), q: writeBig(q), qq: writeBig(sq(q)) };
  const rungs = map(SQRT_LADDER, (p, k) => {
    const s = grow(frame, RUNG_AT(k), RUNG_AT(k) + 8);
    if (s <= 0) return null;
    const y = RUNG_Y(k);
    const rungTextY = y + 6;
    const gapText = { y: y + 6, text: fill(t.gapRow ?? "", { gap: writeBig(sub(TWO, sq(p))) }) } as const;
    return (
      <g key={k} opacity={s}>
        <line {...LADDER_SCENE.rung} y1={y} y2={y} />
        <Line {...LADDER_SCENE.rungText} y={rungTextY} text={writeBig(p)} />
        <Line {...LADDER_SCENE.gapText} {...gapText} />
      </g>
    );
  });
  const mastGroupOpacity = grow(frame, 0, 6);
  const topTextText = t.sqrtTop ?? "";
  const sideGroupOpacity = grow(frame, 10, 18);
  const setTextText = t.setLine ?? "";
  const nextTextText = t.qLine ?? "";
  const stepTextText = fill(t.stepLine ?? "", slots);
  const checkTextText = fill(t.checkLine ?? "", slots);
  const noTopText = { text: t.noTop ?? "", opacity: grow(frame, 90, 100) } as const;
  return (
    <svg viewBox={FLD_VIEW} style={FULL_SIZE}>
      <g opacity={mastGroupOpacity}>
        <line {...LADDER_SCENE.mast} />
        <line {...LADDER_SCENE.rope} />
        <circle {...LADDER_SCENE.ring} />
        <Line {...LADDER_SCENE.topText} text={topTextText} />
      </g>
      {rungs}
      <g opacity={sideGroupOpacity}>
        <Line {...LADDER_SCENE.setText} text={setTextText} />
        <Line {...LADDER_SCENE.nextText} text={nextTextText} />
        <Line {...LADDER_SCENE.stepText} text={stepTextText} />
        <Line {...LADDER_SCENE.checkText} text={checkTextText} />
      </g>
      <Line {...LADDER_SCENE.noTopText} {...noTopText} />
    </svg>
  );
}
