"use client";

import React from "react";
import { clamp, floor, map } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { fill } from "@/components/formats/labs/inverse-math-text";
import { TWO, nextUp, square, sub, writeBig } from "@/components/formats/labs/field-square-root";
import { SQUARE_ROOT_LADDER } from "@/components/assembly3d/sculpt-sandeq-example";
import { FIELD_VIEW, HUE, Line } from "./field-scene-kit";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import type { BigFraction } from "@/components/formats/labs/field-square-root";
import * as Drawing from "@/components/ui/Drawing";

const MAST_X = 210;
const RUNG_Y = (rung: number) => 292 - rung * 44;
const TOP_Y = 30;
const RIGHT_X = 470;
/** Frame at which rung k appears. */
const RUNG_AT = (rung: number) => 8 + rung * 14;

const LADDER_SCENE = {
  rung: { x1: MAST_X - 44, x2: MAST_X + 44, stroke: HUE.sea, strokeWidth: "4", strokeLinecap: "round" },
  rungText: { x: MAST_X - 56, color: HUE.ink, size: 16, anchor: "end" },
  gapText: { x: MAST_X + 56, color: HUE.muted, size: 15, anchor: "start" },
  mast: { x1: MAST_X, y1: 318, x2: MAST_X, y2: TOP_Y + 18, stroke: HUE.sand, strokeWidth: "5", strokeLinecap: "round" },
  rope: {
    x1: MAST_X,
    y1: TOP_Y + 14,
    x2: MAST_X,
    y2: TOP_Y - 6,
    stroke: HUE.gold,
    strokeWidth: "3",
    strokeDasharray: "4 4",
  },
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
export function LadderScene({ frame, labels }: ActionProps) {
  const shown = clamp(floor((frame - 8) / 14) + 1, 0, SQUARE_ROOT_LADDER.length);
  const current = SQUARE_ROOT_LADDER[clamp(shown - 1, 0, SQUARE_ROOT_LADDER.length - 2)];
  const fraction = nextUp(current);
  const slots = { p: writeBig(current), q: writeBig(fraction), qq: writeBig(square(fraction)) };
  const renderRung = (fraction: BigFraction, index: number) => {
    const progress = grow(frame, RUNG_AT(index), RUNG_AT(index) + 8);
    if (progress <= 0) return null;
    const y = RUNG_Y(index);
    const rungTextY = y + 6;
    const gapText = {
      y: y + 6,
      text: fill(labels.gapRow ?? "", { gap: writeBig(sub(TWO, square(fraction))) }),
    } as const;
    return (
      <Drawing.Group key={index} opacity={progress}>
        <Drawing.Line {...LADDER_SCENE.rung} y1={y} y2={y} />
        <Line {...LADDER_SCENE.rungText} y={rungTextY} text={writeBig(fraction)} />
        <Line {...LADDER_SCENE.gapText} {...gapText} />
      </Drawing.Group>
    );
  };
  const rungs = map(SQUARE_ROOT_LADDER, renderRung);
  const mastGroupOpacity = grow(frame, 0, 6);
  const topTextText = labels.sqrtTop ?? "";
  const sideGroupOpacity = grow(frame, 10, 18);
  const setTextText = labels.setLine ?? "";
  const nextTextText = labels.qLine ?? "";
  const stepTextText = fill(labels.stepLine ?? "", slots);
  const checkTextText = fill(labels.checkLine ?? "", slots);
  const noTopText = { text: labels.noTop ?? "", opacity: grow(frame, 90, 100) } as const;
  return (
    <Drawing.Canvas viewBox={FIELD_VIEW} style={FULL_SIZE}>
      <Drawing.Group opacity={mastGroupOpacity}>
        <Drawing.Line {...LADDER_SCENE.mast} />
        <Drawing.Line {...LADDER_SCENE.rope} />
        <Drawing.Circle {...LADDER_SCENE.ring} />
        <Line {...LADDER_SCENE.topText} text={topTextText} />
      </Drawing.Group>
      {rungs}
      <Drawing.Group opacity={sideGroupOpacity}>
        <Line {...LADDER_SCENE.setText} text={setTextText} />
        <Line {...LADDER_SCENE.nextText} text={nextTextText} />
        <Line {...LADDER_SCENE.stepText} text={stepTextText} />
        <Line {...LADDER_SCENE.checkText} text={checkTextText} />
      </Drawing.Group>
      <Line {...LADDER_SCENE.noTopText} {...noTopText} />
    </Drawing.Canvas>
  );
}
