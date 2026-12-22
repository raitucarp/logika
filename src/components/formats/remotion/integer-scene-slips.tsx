"use client";

import React from "react";
import { round } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { BoxSvg, Line, SlipSvg } from "./integer-scene-kit";
import { CrateColumn, HUE, INTEGER_VIEW } from "./integer-scene-kit-parts";
import { balanceOf, boxText, checkTex, pairText, signed, slip } from "../labs/integer-math";
import { FULL_SIZE, type ActionProps, type StageLabels } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

/** Juragan Haris's two slips: no crate in and two out, four in and six out. */
const FIRST_SLIP = slip(0, 2);
const SECOND_SLIP = slip(4, 6);
const BASE = 236;
const LEFT = 170;
const RIGHT = 450;
const BOX = { x: 745, y: 210 };

/** Where a slip card sits at progress p of its slide into the box (and how big it is). */
const slide = (x: number, progress: number) => ({
  x: round(x + (BOX.x - x) * progress, 2),
  y: round(292 + (BOX.y - 40 - 292) * progress, 2),
});

const SLIP_STACK = {
  inCrates: { y: BASE, kind: "in" },
  outCrates: { y: BASE, kind: "out" },
  inText: { y: BASE + 22, size: 15, color: HUE.in },
  outText: { y: BASE + 22, size: 15, color: HUE.out },
} as const;

interface SlipStackProps {
  readonly x: number;
  readonly slip: ReturnType<typeof slip>;
  readonly grown: number;
  readonly labels: StageLabels;
}

/** One slip: its crates in and out, stacked side by side, with captions under them. */
function SlipStack({ x, slip: otherSlip, grown, labels }: SlipStackProps) {
  const stackOpacity = round(Math.min(1, grown * 2), 2);
  const inCratesX = x - 32;
  const outCratesX = x + 32;
  const inText = { x: x - 32, text: labels.inLabel ?? "" } as const;
  const outText = { x: x + 32, text: labels.outLabel ?? "" } as const;
  return (
    <g opacity={stackOpacity}>
      <CrateColumn x={inCratesX} {...SLIP_STACK.inCrates} crateCount={otherSlip.masuk} growth={grown} />
      <CrateColumn x={outCratesX} {...SLIP_STACK.outCrates} crateCount={otherSlip.keluar} growth={grown} />
      <Line {...inText} {...SLIP_STACK.inText} />
      <Line {...outText} {...SLIP_STACK.outText} />
    </g>
  );
}

const SLIPS_SCENE = {
  claimText: { x: 40, y: 34, anchor: "start", size: 19 },
  crossDown: {
    x1: LEFT - 32,
    y1: BASE - 4,
    x2: RIGHT + 32,
    y2: BASE - SECOND_SLIP.keluar * 18 - 4,
    stroke: HUE.gold,
    strokeWidth: "2.5",
    strokeDasharray: "6 5",
  },
  crossUp: {
    x1: RIGHT - 32,
    y1: BASE - SECOND_SLIP.masuk * 18 - 4,
    x2: LEFT + 32,
    y2: BASE - FIRST_SLIP.keluar * 18 - 4,
    stroke: HUE.gold,
    strokeWidth: "2.5",
    strokeDasharray: "6 5",
  },
  crossTitle: { x: (LEFT + RIGHT) / 2, y: 78, size: 16, color: HUE.muted },
  checkText: { x: (LEFT + RIGHT) / 2, y: 104, text: checkTex(FIRST_SLIP, SECOND_SLIP), size: 21, color: HUE.gold },
  sameText: { x: BOX.x, y: BOX.y + 62, size: 16, color: HUE.gold },
} as const;

/**
 * Babak 1: Juragan Haris lays two slips side by side and says they differ (as pairs they do). Mbah Sumi adds
 * crosswise, masuk of one with keluar of the other: 0 + 6 = 6 = 4 + 2. Both slips slide into the same box.
 */
export function SlipsScene({ frame, labels }: ActionProps) {
  const left = grow(frame, 2, 18);
  const right = grow(frame, 14, 32);
  const claim = grow(frame, 30, 40);
  const cross = grow(frame, 44, 58);
  const into = grow(frame, 72, 94);
  const glow = grow(frame, 92, 100);
  const first = slide(LEFT, into);
  const second = slide(RIGHT, into);
  const claimTextText = `${labels.harisName ?? ""}: ${pairText(FIRST_SLIP)} ≠ ${pairText(SECOND_SLIP)}`;
  const crossGroupOpacity = round(cross, 2);
  const crossTitleText = labels.crossTitle ?? "";
  const boxGroupOpacity = round(grow(frame, 60, 70), 2);
  const sameTextText = `${labels.sameLine ?? ""} ${signed(balanceOf(FIRST_SLIP))}`;
  const firstSlip = { x: first.x, y: first.y, opacity: left * (1 - into * 0.35), isGlowing: into >= 1 };
  const secondSlip = { x: second.x, y: second.y + into * 8, opacity: right * (1 - into * 0.35), isGlowing: into >= 1 };
  return (
    <Drawing.Canvas viewBox={INTEGER_VIEW} style={FULL_SIZE}>
      <Line {...SLIPS_SCENE.claimText} text={claimTextText} opacity={claim} />
      <SlipStack x={LEFT} slip={FIRST_SLIP} grown={left} labels={labels} />
      <SlipStack x={RIGHT} slip={SECOND_SLIP} grown={right} labels={labels} />
      <Drawing.Group opacity={crossGroupOpacity}>
        <Drawing.Line {...SLIPS_SCENE.crossDown} />
        <Drawing.Line {...SLIPS_SCENE.crossUp} />
        <Line {...SLIPS_SCENE.crossTitle} text={crossTitleText} />
        <Line {...SLIPS_SCENE.checkText} />
      </Drawing.Group>
      <Drawing.Group opacity={boxGroupOpacity}>
        <BoxSvg x={BOX.x} y={BOX.y} label={boxText(FIRST_SLIP)} glow={glow} />
        <Line {...SLIPS_SCENE.sameText} text={sameTextText} opacity={glow} />
      </Drawing.Group>
      <SlipSvg {...firstSlip} text={pairText(FIRST_SLIP)} />
      <SlipSvg {...secondSlip} text={pairText(SECOND_SLIP)} />
    </Drawing.Canvas>
  );
}
