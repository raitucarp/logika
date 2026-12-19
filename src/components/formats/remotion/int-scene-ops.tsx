"use client";

import React from "react";
import { map, range, round } from "lodash-es";
import { grow } from "./prop-scene-kit";
import { HUE, INT_VIEW, Line } from "./int-scene-kit";
import { addSlips, balanceOf, boxText, embed, mulSlips, signed, slip } from "../labs/int-math";
import { FULL_SIZE, type ActProps } from "./stage-kit";

/** The running sums of the scene: [5, 2] + [1, 4] and [2, 5] × [3, 1]. */
const ADD = { x: slip(5, 2), y: slip(1, 4) };
const MUL = { x: slip(2, 5), y: slip(3, 1) };
const NATS = range(0, 6);
const natX = (n: number) => 150 + n * 120;

const raw = (s: { readonly masuk: number; readonly keluar: number }) => `[${s.masuk}, ${s.keluar}]`;
const addLine = () => {
  const r = addSlips(ADD.x, ADD.y);
  return `${raw(ADD.x)} + ${raw(ADD.y)} = [${ADD.x.masuk} + ${ADD.y.masuk}, ${ADD.x.keluar} + ${ADD.y.keluar}] = ${raw(r)}`;
};
const mulLine = () => {
  const { masuk: a, keluar: b } = MUL.x;
  const { masuk: c, keluar: d } = MUL.y;
  return `${raw(MUL.x)} × ${raw(MUL.y)} = [${a}·${c} + ${b}·${d}, ${a}·${d} + ${b}·${c}] = ${raw(mulSlips(MUL.x, MUL.y))}`;
};
/** The same sum read as balances: (+3) + (−3) = 0 and (−3) × (+2) = −6. */
const balances = (x: number, op: string, y: number, r: number) => `(${signed(x, true)}) ${op} (${signed(y, true)}) = ${signed(r, true)}`;

/**
 * Babak 3: boxes are added and multiplied through any of their slips (masuk with masuk, keluar with keluar; the
 * crosswise rule for ×), and every natural number n takes a seat in ℤ as the box [n, 0], which is not n itself.
 */
export function OpsScene({ frame, t }: ActProps) {
  const add = grow(frame, 4, 16);
  const mul = grow(frame, 30, 42);
  const nat = grow(frame, 58, 70);
  const arrows = grow(frame, 70, 86);
  const sum = addSlips(ADD.x, ADD.y);
  const prod = mulSlips(MUL.x, MUL.y);
  const naturalDots = map(NATS, (n) => {
    const embedHead = arrows > 0.9 ? "url(#intEmbedArrow)" : undefined;
    return (
      <g key={n}>
        <circle cx={natX(n)} cy={201} r={17} fill="rgba(95,168,211,0.25)" stroke={HUE.in} strokeWidth="2" />
        <Line x={natX(n)} y={208} text={String(n)} size={18} />
        <line x1={natX(n)} y1={222} x2={natX(n)} y2={round(222 + 34 * arrows, 2)} stroke={HUE.gold} strokeWidth="2.5" markerEnd={embedHead} />
        <g opacity={round(arrows, 2)}>
          <rect x={natX(n) - 40} y={266} width={80} height={32} rx={7} fill="rgba(235,193,99,0.16)" stroke={HUE.gold} strokeWidth="1.5" />
          <Line x={natX(n)} y={288} text={boxText(embed(n))} size={17} color={HUE.gold} />
        </g>
      </g>
    );
  });
  return (
    <svg viewBox={INT_VIEW} style={FULL_SIZE}>
      <g opacity={round(add, 2)}>
        <Line x={40} y={30} anchor="start" text={t.addTitle ?? ""} size={15} color={HUE.muted} />
        <Line x={40} y={58} anchor="start" text={addLine()} size={20} />
        <Line x={840} y={58} anchor="end" text={balances(balanceOf(ADD.x), "+", balanceOf(ADD.y), balanceOf(sum))} size={17} color={HUE.teal} opacity={grow(frame, 16, 24)} />
      </g>
      <g opacity={round(mul, 2)}>
        <Line x={40} y={98} anchor="start" text={t.mulTitle ?? ""} size={15} color={HUE.muted} />
        <Line x={40} y={126} anchor="start" text={mulLine()} size={20} />
        <Line x={840} y={126} anchor="end" text={balances(balanceOf(MUL.x), "×", balanceOf(MUL.y), balanceOf(prod))} size={17} color={HUE.teal} opacity={grow(frame, 42, 50)} />
      </g>
      <g opacity={round(nat, 2)}>
        <Line x={40} y={170} anchor="start" text={t.embedTitle ?? ""} size={15} color={HUE.muted} />
        <Line x={60} y={208} text={t.natCaption ?? ""} size={20} color={HUE.in} />
        <Line x={60} y={288} text={t.intCaption ?? ""} size={20} color={HUE.gold} />
        {naturalDots}
      </g>
      <defs>
        <marker id="intEmbedArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0 L10 5 L0 10 z" fill={HUE.gold} />
        </marker>
      </defs>
      <Line x={840} y={318} anchor="end" text={t.embedLine ?? ""} size={15} color={HUE.gold} opacity={grow(frame, 88, 98)} />
    </svg>
  );
}
