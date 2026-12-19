"use client";

import React from "react";
import { map, range, round } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { Line } from "./int-scene-kit";
import { HUE, INT_VIEW } from "./int-scene-kit-parts";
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

const OPS_SCENE = {
  naturalDisc: { cy: 201, r: 17, fill: "rgba(95,168,211,0.25)", stroke: HUE.in, strokeWidth: "2" },
  naturalText: { y: 208, size: 18 },
  embedArrow: { y1: 222, stroke: HUE.gold, strokeWidth: "2.5" },
  seatBox: { y: 266, width: 80, height: 32, rx: 7, fill: "rgba(235,193,99,0.16)", stroke: HUE.gold, strokeWidth: "1.5" },
  seatText: { y: 288, size: 17, color: HUE.gold },
  addTitle: { x: 40, y: 30, anchor: "start", size: 15, color: HUE.muted },
  addText: { x: 40, y: 58, anchor: "start", text: addLine(), size: 20 },
  addBalance: { x: 840, y: 58, anchor: "end", size: 17, color: HUE.teal },
  mulTitle: { x: 40, y: 98, anchor: "start", size: 15, color: HUE.muted },
  mulText: { x: 40, y: 126, anchor: "start", text: mulLine(), size: 20 },
  mulBalance: { x: 840, y: 126, anchor: "end", size: 17, color: HUE.teal },
  embedTitle: { x: 40, y: 170, anchor: "start", size: 15, color: HUE.muted },
  natText: { x: 60, y: 208, size: 20, color: HUE.in },
  intText: { x: 60, y: 288, size: 20, color: HUE.gold },
  arrowhead: { id: "intEmbedArrow", viewBox: "0 0 10 10", refX: "8", refY: "5", markerWidth: "6", markerHeight: "6", orient: "auto" },
  arrowTip: { d: "M0 0 L10 5 L0 10 z", fill: HUE.gold },
  embedText: { x: 840, y: 318, anchor: "end", size: 15, color: HUE.gold },
} as const;

/** Boxes added: masuk with masuk, keluar with keluar. */
function SumLines({ frame, t }: ActProps) {
  const add = grow(frame, 4, 16);
  const sum = addSlips(ADD.x, ADD.y);
  const addGroupOpacity = round(add, 2);
  const addTitleText = t.addTitle ?? "";
  const addBalance = { text: balances(balanceOf(ADD.x), "+", balanceOf(ADD.y), balanceOf(sum)), opacity: grow(frame, 16, 24) };
  return (
    <g opacity={addGroupOpacity}>
      <Line {...OPS_SCENE.addTitle} text={addTitleText} />
      <Line {...OPS_SCENE.addText} />
      <Line {...OPS_SCENE.addBalance} {...addBalance} />
    </g>
  );
}

/** Boxes multiplied by the crosswise rule. */
function ProductLines({ frame, t }: ActProps) {
  const mul = grow(frame, 30, 42);
  const prod = mulSlips(MUL.x, MUL.y);
  const mulGroupOpacity = round(mul, 2);
  const mulTitleText = t.mulTitle ?? "";
  const mulBalance = { text: balances(balanceOf(MUL.x), "×", balanceOf(MUL.y), balanceOf(prod)), opacity: grow(frame, 42, 50) };
  return (
    <g opacity={mulGroupOpacity}>
      <Line {...OPS_SCENE.mulTitle} text={mulTitleText} />
      <Line {...OPS_SCENE.mulText} />
      <Line {...OPS_SCENE.mulBalance} {...mulBalance} />
    </g>
  );
}

/** Every natural number n takes its seat in ℤ as the box [n, 0]. */
function NaturalSeats({ frame, t }: ActProps) {
  const nat = grow(frame, 58, 70);
  const arrows = grow(frame, 70, 86);
  const naturalDots = map(NATS, (n) => {
    const embedHead = arrows > 0.9 ? "url(#intEmbedArrow)" : undefined;
    const embedArrowY2 = round(222 + 34 * arrows, 2);
    const seatGroupOpacity = round(arrows, 2);
    const seatBoxX = natX(n) - 40;
    return (
      <g key={n}>
        <circle cx={natX(n)} {...OPS_SCENE.naturalDisc} />
        <Line x={natX(n)} {...OPS_SCENE.naturalText} text={String(n)} />
        <line x1={natX(n)} {...OPS_SCENE.embedArrow} x2={natX(n)} y2={embedArrowY2} markerEnd={embedHead} />
        <g opacity={seatGroupOpacity}>
          <rect x={seatBoxX} {...OPS_SCENE.seatBox} />
          <Line x={natX(n)} {...OPS_SCENE.seatText} text={boxText(embed(n))} />
        </g>
      </g>
    );
  });
  const natGroupOpacity = round(nat, 2);
  const embedTitleText = t.embedTitle ?? "";
  const natTextText = t.natCaption ?? "";
  const intTextText = t.intCaption ?? "";
  return (
    <g opacity={natGroupOpacity}>
      <Line {...OPS_SCENE.embedTitle} text={embedTitleText} />
      <Line {...OPS_SCENE.natText} text={natTextText} />
      <Line {...OPS_SCENE.intText} text={intTextText} />
      {naturalDots}
    </g>
  );
}

/**
 * Babak 3: boxes are added and multiplied through any of their slips (masuk with masuk, keluar with keluar; the
 * crosswise rule for ×), and every natural number n takes a seat in ℤ as the box [n, 0], which is not n itself.
 */
export function OpsScene({ frame, t }: ActProps) {
  const embedText = { text: t.embedLine ?? "", opacity: grow(frame, 88, 98) } as const;
  return (
    <svg viewBox={INT_VIEW} style={FULL_SIZE}>
      <SumLines frame={frame} t={t} />
      <ProductLines frame={frame} t={t} />
      <NaturalSeats frame={frame} t={t} />
      <defs>
        <marker {...OPS_SCENE.arrowhead}>
          <path {...OPS_SCENE.arrowTip} />
        </marker>
      </defs>
      <Line {...OPS_SCENE.embedText} {...embedText} />
    </svg>
  );
}
