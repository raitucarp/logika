"use client";

import React from "react";
import { map, round } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { CUT_VIEW, HUE, PostSvg, postY, type PostSpecification } from "./cut-scene-kit";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

interface RenderWaterPostInput {
  level: number;
  x: number;
  name: string;
}

const ROOT2 = Math.SQRT2;
const POST: Omit<PostSpecification, "level" | "x"> = {
  yLow: 280,
  yHigh: 70,
  low: 0,
  high: 3,
  denominator: 2,
  every: 2,
};
const NEGATIVE: Omit<PostSpecification, "level" | "x"> = {
  yLow: 280,
  yHigh: 70,
  low: -3,
  high: 0,
  denominator: 2,
  every: 2,
};
/** The three posts of the sum and the mirrored post of the negative. */
const xValues = { first: 110, second: 280, sum: 470, mirror: 740 };

const DOT = {
  markDot: { r: 6, stroke: HUE.night, strokeWidth: 1.5 },
  markText: { fontSize: 15, fontWeight: "bold" },
} as const;

interface DotProps {
  readonly x: number;
  readonly y: number;
  readonly text: string;
  readonly tone: string;
  readonly opacity: number;
}

/** A marked fraction on a post: a dot and its value to the right. */
function Dot({ x, y, text, tone, opacity }: DotProps) {
  const markOpacity = round(opacity, 2);
  const markText = { x: x + 14, y: y + 5 };
  return (
    <g opacity={markOpacity}>
      <circle cx={x} cy={y} {...DOT.markDot} fill={tone} />
      <text {...markText} {...DOT.markText} fill={tone}>
        {text}
      </text>
    </g>
  );
}

const OPERATIONS_SCENE = {
  nameText: { y: 40, textAnchor: "middle", fontSize: 16, fontWeight: "bold", fill: HUE.ink },
  sumText: { x: xValues.second + 95, y: 315, textAnchor: "middle", fontSize: 15, fontWeight: "bold", fill: HUE.gold },
  mirrorName: { x: xValues.mirror, y: 40, textAnchor: "middle", fontSize: 16, fontWeight: "bold", fill: HUE.ink },
  mirrorText: { x: xValues.mirror, y: 315, textAnchor: "middle", fontSize: 15, fontWeight: "bold", fill: HUE.coral },
} as const;

const renderWaterPost = ({ level, x, name }: RenderWaterPostInput) => {
  const waterLevel = level > 0 ? level : null;
  return (
    <g key={x}>
      <PostSvg {...POST} x={x} level={waterLevel} />
      <text x={x} {...OPERATIONS_SCENE.nameText}>
        {name}
      </text>
    </g>
  );
};

/**
 * Babak 3: α = √2 and β = 1 on two posts; a submerged mark of each, 7/5 and 9/10, add to 23/10, a submerged mark
 * of α + β = 1 + √2. Then the post seen in the lake's mirror: −α = {p − q : p < 0, q ∉ α}, with −1/2 − 3/2 = −2.
 */
export function OperationsScene({ frame, labels }: ActionProps) {
  const rise = grow(frame, 2, 22);
  const sum = grow(frame, 30, 44);
  const negative = grow(frame, 58, 70);
  const y = (reading: number) => postY({ ...POST, x: 0, level: null }, reading);
  const negativeY = (reading: number) => postY({ ...NEGATIVE, x: 0, level: null }, reading);
  const posts = map(
    [
      { x: xValues.first, level: ROOT2 * rise, name: labels.alphaName },
      { x: xValues.second, level: rise, name: labels.betaName },
      { x: xValues.sum, level: (1 + ROOT2) * sum, name: labels.sumName },
    ],
    renderWaterPost
  );
  const alphaMark = { y: y(1.4), opacity: grow(frame, 20, 26) };
  const betaMark = { y: y(0.9), opacity: grow(frame, 24, 30) };
  const sumMarkY = y(2.3);
  const sumTextOpacity = round(sum, 2);
  const mirrorGroupOpacity = round(negative, 2);
  const mirrorMark = { y: negativeY(-2), opacity: grow(frame, 76, 84) };
  const mirrorTextOpacity = round(grow(frame, 80, 90), 2);
  return (
    <Drawing.Canvas viewBox={CUT_VIEW} style={FULL_SIZE}>
      {posts}
      <Dot x={xValues.first} {...alphaMark} text={labels.pMark} tone={HUE.gold} />
      <Dot x={xValues.second} {...betaMark} text={labels.qMark} tone={HUE.gold} />
      <Dot x={xValues.sum} y={sumMarkY} text={labels.tMark} tone={HUE.gold} opacity={sum} />
      <Drawing.Text {...OPERATIONS_SCENE.sumText} opacity={sumTextOpacity}>
        {labels.sumLine}
      </Drawing.Text>
      <Drawing.Group opacity={mirrorGroupOpacity}>
        <PostSvg {...NEGATIVE} x={xValues.mirror} level={-ROOT2} />
        <Drawing.Text {...OPERATIONS_SCENE.mirrorName}>{labels.negName}</Drawing.Text>
        <Dot x={xValues.mirror} {...mirrorMark} text={labels.negMark} tone={HUE.coral} />
        <Drawing.Text {...OPERATIONS_SCENE.mirrorText} opacity={mirrorTextOpacity}>
          {labels.negLine}
        </Drawing.Text>
      </Drawing.Group>
    </Drawing.Canvas>
  );
}
