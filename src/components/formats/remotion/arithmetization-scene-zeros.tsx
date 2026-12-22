"use client";

import React from "react";
import { map, range, round } from "lodash-es";
import { Cross } from "./prop-scene-kit";
import { grow } from "./prop-scene-kit-parts";
import { Card, Line } from "./arithmetization-scene-kit";
import { INTEGER_VIEW, HUE } from "./arithmetization-scene-kit-parts";
import { depthOf, integerNumber, naturalNumber, rationalNumber } from "../labs/arithmetization-sets";
import { number } from "../labs/arithmetization-keys";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import type { ArithmetizationNode } from "../labs/arithmetization-set-types";
import * as Drawing from "@/components/ui/Drawing";

interface RenderZeroCardInput {
  text: string;
  x: number;
  node: ArithmetizationNode;
}

/** The natural 0, the integer 0_ℤ = [0, 0]_∼ and the rational 0_ℚ = [0_ℤ, 1_ℤ]_∽, with their brace depths. */
const ZEROS = [
  { x: 150, text: "0", node: number(naturalNumber(0)) },
  { x: 440, text: "0_ℤ = [0, 0]_∼", node: number(integerNumber(0)) },
  { x: 730, text: "0_ℚ = [0_ℤ, 1_ℤ]_∽", node: number(rationalNumber(0, 1)) },
];
const NATS = range(4);
const ROW = { nat: 236, rational: 304 };
const columnX = (index: number) => 300 + index * 100;

const ZEROS_SCENE = {
  zeroCard: { y: 44 },
  depthText: { y: 94, size: 15, color: HUE.muted },
  unequalSign: { y: 54, text: "≠", size: 30, color: HUE.out },
  natText: { y: ROW.nat, size: 20, color: HUE.teal },
  shaft: { y1: ROW.nat + 8, stroke: HUE.gold, strokeWidth: "2.5" },
  tip: { fill: "none", stroke: HUE.gold, strokeWidth: "2.5" },
  rationalText: { y: ROW.rational, size: 20, color: HUE.gold },
  noNatText: { x: 440, y: 130, size: 16, color: HUE.out },
  claimText: { x: 140, y: 278, textAnchor: "middle", fontSize: "30", fontWeight: "bold", fill: HUE.ink },
  strike: { centerX: 140, centerY: 268 },
  subsetText: { x: 140, y: 314, size: 14, color: HUE.muted },
  embedText: { x: 650, y: ROW.nat + 36, anchor: "start", size: 16, color: HUE.gold },
} as const;

/**
 * Babak 3: three zeros side by side, the natural 0, the integer 0_ℤ and the rational 0_ℚ, at brace depths 0, 3 and
 * 6, none equal to another. "ℕ ⊆ ℚ" is struck out as written; what holds is the embedding n ↦ n_ℚ, drawn as arrows.
 */
export function ZerosScene({ frame, labels }: ActionProps) {
  const claim = grow(frame, 46, 54);
  const cross = grow(frame, 56, 64);
  const renderZeroCard = ({ text, x, node }: RenderZeroCardInput, index: number) => {
    const progress = grow(frame, 4 + index * 10, 14 + index * 10);
    const cardWidth = index === 0 ? 90 : 230;
    const cardColor = index === 0 ? HUE.teal : HUE.gold;
    const depthTextText = `${labels.depthWord ?? ""} ${depthOf(node, "kuratowski")}`;
    return (
      <Drawing.Group key={text}>
        <Card x={x} {...ZEROS_SCENE.zeroCard} width={cardWidth} text={text} color={cardColor} opacity={progress} />
        <Line x={x} {...ZEROS_SCENE.depthText} text={depthTextText} opacity={progress} />
      </Drawing.Group>
    );
  };
  const zeroCards = map(ZEROS, renderZeroCard);
  const renderUnequalSign = (x: number) => {
    const unequalSignOpacity = grow(frame, 30, 38);
    return <Line key={x} x={x} {...ZEROS_SCENE.unequalSign} opacity={unequalSignOpacity} />;
  };
  const unequalSigns = map([295, 585], renderUnequalSign);
  const renderNaturalRow = (nat: number, index: number) => {
    const progress = grow(frame, 66 + index * 6, 74 + index * 6);
    const columnOpacity = round(progress, 2);
    const shaftY2 = round(ROW.nat + 8 + (ROW.rational - ROW.nat - 30) * progress, 2);
    const tipPath = `M${columnX(index) - 6} ${ROW.rational - 26} L${columnX(index)} ${ROW.rational - 18} L${columnX(index) + 6} ${ROW.rational - 26}`;
    const rationalTextText = `${nat}_ℚ`;
    return (
      <Drawing.Group key={nat} opacity={columnOpacity}>
        <Line x={columnX(index)} {...ZEROS_SCENE.natText} text={String(nat)} />
        <Drawing.Line x1={columnX(index)} {...ZEROS_SCENE.shaft} x2={columnX(index)} y2={shaftY2} />
        <Drawing.Path d={tipPath} {...ZEROS_SCENE.tip} />
        <Line x={columnX(index)} {...ZEROS_SCENE.rationalText} text={rationalTextText} />
      </Drawing.Group>
    );
  };
  const naturalRows = map(NATS, renderNaturalRow);
  const noNatText = { text: labels.noNatLine ?? "", opacity: grow(frame, 34, 42) } as const;
  const claimGroupOpacity = round(claim, 2);
  const subsetTextText = labels.subsetWord ?? "";
  const embedText = { text: labels.embedLine ?? "", opacity: grow(frame, 86, 96) } as const;
  return (
    <Drawing.Canvas viewBox={INTEGER_VIEW} style={FULL_SIZE}>
      {zeroCards}
      {unequalSigns}
      <Line {...ZEROS_SCENE.noNatText} {...noNatText} />
      <Drawing.Group opacity={claimGroupOpacity}>
        <Drawing.Text {...ZEROS_SCENE.claimText}>ℕ ⊆ ℚ</Drawing.Text>
        <Cross {...ZEROS_SCENE.strike} progress={cross} />
        <Line {...ZEROS_SCENE.subsetText} text={subsetTextText} />
      </Drawing.Group>
      {naturalRows}
      <Line {...ZEROS_SCENE.embedText} {...embedText} />
    </Drawing.Canvas>
  );
}
