"use client";

import React from "react";
import { round } from "lodash-es";
import { grow } from "./prop-scene-kit";
import { BoxSvg, CrateColumn, HUE, INT_VIEW, Line, SlipSvg } from "./int-scene-kit";
import { balanceOf, boxText, checkTex, pairText, signed, slip } from "../labs/int-math";
import { FULL_SIZE, type ActProps, type StageLabels } from "./stage-kit";

/** Juragan Haris's two slips: no crate in and two out, four in and six out. */
const A = slip(0, 2);
const B = slip(4, 6);
const BASE = 236;
const LEFT = 170;
const RIGHT = 450;
const BOX = { x: 745, y: 210 };

/** Where a slip card sits at progress p of its slide into the box (and how big it is). */
const slide = (x: number, p: number) => ({ x: round(x + (BOX.x - x) * p, 2), y: round(292 + (BOX.y - 40 - 292) * p, 2) });

/** One slip: its crates in and out, stacked side by side, with captions under them. */
function SlipStack({ x, s, grown, t }: { readonly x: number; readonly s: ReturnType<typeof slip>; readonly grown: number; readonly t: StageLabels }) {
  return (
    <g opacity={round(Math.min(1, grown * 2), 2)}>
      <CrateColumn x={x - 32} y={BASE} n={s.masuk} kind="in" s={grown} />
      <CrateColumn x={x + 32} y={BASE} n={s.keluar} kind="out" s={grown} />
      <Line x={x - 32} y={BASE + 22} text={t.inLabel ?? ""} size={15} color={HUE.in} />
      <Line x={x + 32} y={BASE + 22} text={t.outLabel ?? ""} size={15} color={HUE.out} />
    </g>
  );
}

/**
 * Babak 1: Juragan Haris lays two slips side by side and says they differ (as pairs they do). Mbah Sumi adds
 * crosswise, masuk of one with keluar of the other: 0 + 6 = 6 = 4 + 2. Both slips slide into the same box.
 */
export function SlipsScene({ frame, t }: ActProps) {
  const left = grow(frame, 2, 18);
  const right = grow(frame, 14, 32);
  const claim = grow(frame, 30, 40);
  const cross = grow(frame, 44, 58);
  const into = grow(frame, 72, 94);
  const glow = grow(frame, 92, 100);
  const a = slide(LEFT, into);
  const b = slide(RIGHT, into);
  return (
    <svg viewBox={INT_VIEW} style={FULL_SIZE}>
      <Line x={40} y={34} anchor="start" text={`${t.harisName ?? ""}: ${pairText(A)} ≠ ${pairText(B)}`} size={19} opacity={claim} />
      <SlipStack x={LEFT} s={A} grown={left} t={t} />
      <SlipStack x={RIGHT} s={B} grown={right} t={t} />
      <g opacity={round(cross, 2)}>
        <line x1={LEFT - 32} y1={BASE - 4} x2={RIGHT + 32} y2={BASE - B.keluar * 18 - 4} stroke={HUE.gold} strokeWidth="2.5" strokeDasharray="6 5" />
        <line x1={RIGHT - 32} y1={BASE - B.masuk * 18 - 4} x2={LEFT + 32} y2={BASE - A.keluar * 18 - 4} stroke={HUE.gold} strokeWidth="2.5" strokeDasharray="6 5" />
        <Line x={(LEFT + RIGHT) / 2} y={78} text={t.crossTitle ?? ""} size={16} color={HUE.muted} />
        <Line x={(LEFT + RIGHT) / 2} y={104} text={checkTex(A, B)} size={21} color={HUE.gold} />
      </g>
      <g opacity={round(grow(frame, 60, 70), 2)}>
        <BoxSvg x={BOX.x} y={BOX.y} label={boxText(A)} glow={glow} />
        <Line x={BOX.x} y={BOX.y + 62} text={`${t.sameLine ?? ""} ${signed(balanceOf(A))}`} size={16} color={HUE.gold} opacity={glow} />
      </g>
      <SlipSvg x={a.x} y={a.y} text={pairText(A)} opacity={left * (1 - into * 0.35)} isGlowing={into >= 1} />
      <SlipSvg x={b.x} y={b.y + into * 8} text={pairText(B)} opacity={right * (1 - into * 0.35)} isGlowing={into >= 1} />
    </svg>
  );
}
