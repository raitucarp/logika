"use client";

import React from "react";
import { map, range, round } from "lodash-es";
import { Cross, grow } from "./prop-scene-kit";
import { ARF_VIEW, Card, HUE, Line } from "./arf-scene-kit";
import { depthOf, intN, natN, num, ratN } from "../labs/arf-sets";
import { FULL_SIZE, type ActProps } from "./stage-kit";

/** The natural 0, the integer 0_ℤ = [0, 0]_∼ and the rational 0_ℚ = [0_ℤ, 1_ℤ]_∽, with their brace depths. */
const ZEROS = [
  { x: 150, text: "0", node: num(natN(0)) },
  { x: 440, text: "0_ℤ = [0, 0]_∼", node: num(intN(0)) },
  { x: 730, text: "0_ℚ = [0_ℤ, 1_ℤ]_∽", node: num(ratN(0, 1)) },
];
const NATS = range(4);
const ROW = { nat: 236, rat: 304 };
const colX = (i: number) => 300 + i * 100;

/**
 * Babak 3: three zeros side by side, the natural 0, the integer 0_ℤ and the rational 0_ℚ, at brace depths 0, 3 and
 * 6, none equal to another. "ℕ ⊆ ℚ" is struck out as written; what holds is the embedding n ↦ n_ℚ, drawn as arrows.
 */
export function ZerosScene({ frame, t }: ActProps) {
  const claim = grow(frame, 46, 54);
  const cross = grow(frame, 56, 64);
  const zeroCards = map(ZEROS, ({ text, x, node }, i) => {
    const p = grow(frame, 4 + i * 10, 14 + i * 10);
    const cardWidth = i === 0 ? 90 : 230;
    const cardColor = i === 0 ? HUE.teal : HUE.gold;
    return (
      <g key={text}>
        <Card x={x} y={44} w={cardWidth} text={text} color={cardColor} opacity={p} />
        <Line x={x} y={94} text={`${t.depthWord ?? ""} ${depthOf(node, "kuratowski")}`} size={15} color={HUE.muted} opacity={p} />
      </g>
    );
  });
  const unequalSigns = map([295, 585], (x) => <Line key={x} x={x} y={54} text="≠" size={30} color={HUE.out} opacity={grow(frame, 30, 38)} />);
  const naturalRows = map(NATS, (n, i) => {
    const p = grow(frame, 66 + i * 6, 74 + i * 6);
    return (
      <g key={n} opacity={round(p, 2)}>
        <Line x={colX(i)} y={ROW.nat} text={String(n)} size={20} color={HUE.teal} />
        <line x1={colX(i)} y1={ROW.nat + 8} x2={colX(i)} y2={round(ROW.nat + 8 + (ROW.rat - ROW.nat - 30) * p, 2)} stroke={HUE.gold} strokeWidth="2.5" />
        <path d={`M${colX(i) - 6} ${ROW.rat - 26} L${colX(i)} ${ROW.rat - 18} L${colX(i) + 6} ${ROW.rat - 26}`} fill="none" stroke={HUE.gold} strokeWidth="2.5" />
        <Line x={colX(i)} y={ROW.rat} text={`${n}_ℚ`} size={20} color={HUE.gold} />
      </g>
    );
  });
  return (
    <svg viewBox={ARF_VIEW} style={FULL_SIZE}>
      {zeroCards}
      {unequalSigns}
      <Line x={440} y={130} text={t.noNatLine ?? ""} size={16} color={HUE.out} opacity={grow(frame, 34, 42)} />
      <g opacity={round(claim, 2)}>
        <text x={140} y={278} textAnchor="middle" fontSize="30" fontWeight="bold" fill={HUE.ink}>ℕ ⊆ ℚ</text>
        <Cross cx={140} cy={268} p={cross} />
        <Line x={140} y={314} text={t.subsetWord ?? ""} size={14} color={HUE.muted} />
      </g>
      {naturalRows}
      <Line x={650} y={ROW.nat + 36} anchor="start" text={t.embedLine ?? ""} size={16} color={HUE.gold} opacity={grow(frame, 86, 96)} />
    </svg>
  );
}
