"use client";

import React from "react";
import { filter, last, map, round } from "lodash-es";
import { fraction, fractionText } from "@/components/formats/labs/cut-fraction";
import { grow } from "./prop-scene-kit-parts";
import { CUT_VIEW, FloodRibbon, HUE, PostSvg, postY, type PostSpecification } from "./cut-scene-kit";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import type { Fraction } from "@/components/formats/labs/cut-fraction";
import * as Drawing from "@/components/ui/Drawing";

interface HasFloodAppearedInput {
  floodLevel: number;
  key: string;
  labelY: number;
}

interface RenderLeftFloodInput {
  floodLevel: number;
  labelY: number;
  key: string;
}

const LEFT: Omit<PostSpecification, "level"> = {
  x: 170,
  yLow: 290,
  yHigh: 60,
  low: 0,
  high: 2,
  denominator: 4,
  every: 2,
};
const RIGHT: Omit<PostSpecification, "level"> = {
  x: 560,
  yLow: 290,
  yHigh: 60,
  low: 0.9,
  high: 1.5,
  denominator: 10,
  every: 1,
};
/** Om Ilyas's three floods (3/4, 4/3, √2; names from the words), and the endless run creeping up to √2 (p² − 2q² = −1). */
const FLOODS = [
  { floodLevel: 3 / 4, key: "flood1", labelY: 204 },
  { floodLevel: 4 / 3, key: "flood2", labelY: 150 },
  { floodLevel: Math.SQRT2, key: "flood3", labelY: 104 },
];
const STEPS = [fraction(1), fraction(7, 5), fraction(41, 29), fraction(239, 169), fraction(1393, 985)];
const STEP_LABEL_Y = [250, 150, 116, 82, 48];
const number = (rational: Fraction) => rational.numerator / rational.denominator;

const FLOODS_SCENE = {
  unionText: { x: LEFT.x, y: 322, textAnchor: "middle", fontSize: 15, fontWeight: "bold", fill: HUE.wet },
  limitMark: { x1: RIGHT.x - 70, x2: RIGHT.x + 250, stroke: HUE.coral, strokeWidth: 2, strokeDasharray: "7 5" },
  limitText: { x: RIGHT.x + 250, textAnchor: "end", fontSize: 15, fontWeight: "bold", fill: HUE.coral },
  endlessText: { x: RIGHT.x + 110, y: 322, textAnchor: "middle", fontSize: 15, fontWeight: "bold", fill: HUE.wet },
} as const;

const renderStepFlood = (step: Fraction, index: number) => {
  const stepRibbonY = postY({ ...RIGHT, level: null }, number(step));
  return (
    <FloodRibbon
      key={index}
      x={RIGHT.x}
      y={stepRibbonY}
      labelY={STEP_LABEL_Y[index]}
      text={fractionText(step)}
      tone={HUE.gold}
    />
  );
};

/**
 * Babak 2: Om Ilyas wants one number for every flood. Three ribbons on the post; their union is simply the highest.
 * Then the endless run 1, 7/5, 41/29, … creeps up and never reaches √2, yet its union is the cut √2: the least
 * level above them all.
 */
export function FloodsScene({ frame, labels }: ActionProps) {
  const hasFloodAppeared = (_: HasFloodAppearedInput, index: number) => frame >= 4 + index * 9;
  const shown = filter(FLOODS, hasFloodAppeared);
  const lambda = grow(frame, 32, 42);
  const leftLevel = lambda > 0 ? Math.SQRT2 * lambda : null;
  const hasStepAppeared = (_: Fraction, index: number) => frame >= 52 + index * 8;
  const steps = filter(STEPS, hasStepAppeared);
  const top = last(steps);
  const limit = grow(frame, 92, 100);
  const SQUARE_ROOT_OF_TWO = postY({ ...RIGHT, level: null }, Math.SQRT2);
  const renderLeftFlood = ({ floodLevel, labelY, key }: RenderLeftFloodInput, index: number) => {
    const leftRibbon = { y: postY({ ...LEFT, level: null }, floodLevel), text: labels[key] ?? "" } as const;
    return <FloodRibbon key={index} x={LEFT.x} {...leftRibbon} labelY={labelY} tone={HUE.gold} />;
  };
  const leftFloods = map(shown, renderLeftFlood);
  const fillLevel = top ? number(top) : null;
  const stepFloods = map(steps, renderStepFlood);
  const unionTextOpacity = round(lambda, 2);
  const rightGroupOpacity = round(grow(frame, 48, 54), 2);
  const limitGroupOpacity = round(limit, 2);
  const limitTextY = SQUARE_ROOT_OF_TWO - 10;
  return (
    <Drawing.Canvas viewBox={CUT_VIEW} style={FULL_SIZE}>
      <PostSvg {...LEFT} level={leftLevel} />
      {leftFloods}
      <Drawing.Text {...FLOODS_SCENE.unionText} opacity={unionTextOpacity}>
        {labels.unionLine}
      </Drawing.Text>
      <Drawing.Group opacity={rightGroupOpacity}>
        <PostSvg {...RIGHT} level={fillLevel} />
        {stepFloods}
        <Drawing.Group opacity={limitGroupOpacity}>
          <Drawing.Line {...FLOODS_SCENE.limitMark} y1={SQUARE_ROOT_OF_TWO} y2={SQUARE_ROOT_OF_TWO} />
          <Drawing.Text {...FLOODS_SCENE.limitText} y={limitTextY}>
            {labels.limitLine}
          </Drawing.Text>
          <Drawing.Text {...FLOODS_SCENE.endlessText}>{labels.endlessLine}</Drawing.Text>
        </Drawing.Group>
      </Drawing.Group>
    </Drawing.Canvas>
  );
}
