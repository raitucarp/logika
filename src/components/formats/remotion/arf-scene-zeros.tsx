"use client";

import React from "react";
import { map, range, round } from "lodash-es";
import { Cross } from "./prop-scene-kit";
import { grow } from "./prop-scene-kit-parts";
import { Card, Line } from "./arf-scene-kit";
import { ARF_VIEW, HUE } from "./arf-scene-kit-parts";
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

const ZEROS_SCENE = {
  zeroCard: { y: 44 },
  depthText: { y: 94, size: 15, color: HUE.muted },
  unequalSign: { y: 54, text: "≠", size: 30, color: HUE.out },
  natText: { y: ROW.nat, size: 20, color: HUE.teal },
  shaft: { y1: ROW.nat + 8, stroke: HUE.gold, strokeWidth: "2.5" },
  tip: { fill: "none", stroke: HUE.gold, strokeWidth: "2.5" },
  ratText: { y: ROW.rat, size: 20, color: HUE.gold },
  noNatText: { x: 440, y: 130, size: 16, color: HUE.out },
  claimText: { x: 140, y: 278, textAnchor: "middle", fontSize: "30", fontWeight: "bold", fill: HUE.ink },
  strike: { cx: 140, cy: 268 },
  subsetText: { x: 140, y: 314, size: 14, color: HUE.muted },
  embedText: { x: 650, y: ROW.nat + 36, anchor: "start", size: 16, color: HUE.gold },
} as const;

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
    const depthTextText = `${t.depthWord ?? ""} ${depthOf(node, "kuratowski")}`;
    return (
      <g key={text}>
        <Card x={x} {...ZEROS_SCENE.zeroCard} w={cardWidth} text={text} color={cardColor} opacity={p} />
        <Line x={x} {...ZEROS_SCENE.depthText} text={depthTextText} opacity={p} />
      </g>
    );
  });
  const unequalSigns = map([295, 585], (x) => {
    const unequalSignOpacity = grow(frame, 30, 38);
    return <Line key={x} x={x} {...ZEROS_SCENE.unequalSign} opacity={unequalSignOpacity} />;
  });
  const naturalRows = map(NATS, (n, i) => {
    const p = grow(frame, 66 + i * 6, 74 + i * 6);
    const columnOpacity = round(p, 2);
    const shaftY2 = round(ROW.nat + 8 + (ROW.rat - ROW.nat - 30) * p, 2);
    const tipPath = `M${colX(i) - 6} ${ROW.rat - 26} L${colX(i)} ${ROW.rat - 18} L${colX(i) + 6} ${ROW.rat - 26}`;
    const ratTextText = `${n}_ℚ`;
    return (
      <g key={n} opacity={columnOpacity}>
        <Line x={colX(i)} {...ZEROS_SCENE.natText} text={String(n)} />
        <line x1={colX(i)} {...ZEROS_SCENE.shaft} x2={colX(i)} y2={shaftY2} />
        <path d={tipPath} {...ZEROS_SCENE.tip} />
        <Line x={colX(i)} {...ZEROS_SCENE.ratText} text={ratTextText} />
      </g>
    );
  });
  const noNatText = { text: t.noNatLine ?? "", opacity: grow(frame, 34, 42) } as const;
  const claimGroupOpacity = round(claim, 2);
  const subsetTextText = t.subsetWord ?? "";
  const embedText = { text: t.embedLine ?? "", opacity: grow(frame, 86, 96) } as const;
  return (
    <svg viewBox={ARF_VIEW} style={FULL_SIZE}>
      {zeroCards}
      {unequalSigns}
      <Line {...ZEROS_SCENE.noNatText} {...noNatText} />
      <g opacity={claimGroupOpacity}>
        <text {...ZEROS_SCENE.claimText}>ℕ ⊆ ℚ</text>
        <Cross {...ZEROS_SCENE.strike} p={cross} />
        <Line {...ZEROS_SCENE.subsetText} text={subsetTextText} />
      </g>
      {naturalRows}
      <Line {...ZEROS_SCENE.embedText} {...embedText} />
    </svg>
  );
}
