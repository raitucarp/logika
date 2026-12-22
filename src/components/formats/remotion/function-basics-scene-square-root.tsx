"use client";

import React from "react";
import { map } from "lodash-es";
import { TONE_HEX, grow } from "./prop-scene-kit-parts";
import { Stamp } from "./tree-scene-kit";
import { OvalMap } from "./function-basics-scene-kit";
import { FUNCTION_BASICS_VIEW, type OvalArrow } from "./function-basics-scene-kit-parts";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

interface CreatePositiveArrowResult {
  from: string;
  to: string;
  progress: number;
  tone: "teal" | "coral";
}

const NUMBERS = ["0", "1", "4", "9"];
const ROOTS = ["−3", "−2", "−1", "0", "1", "2", "3"];
/** n ↦ the positive root (kept) and n ↦ the negative root (taken away later). */
const POSITIVE: [string, string][] = [
  ["0", "0"],
  ["1", "1"],
  ["4", "2"],
  ["9", "3"],
];
const NEGATIVE: [string, string][] = [
  ["1", "−1"],
  ["4", "−2"],
  ["9", "−3"],
];

const SQUARE_ROOT_SCENE = {
  twoTitle: { x: 440, y: 24, textAnchor: "middle", fill: TONE_HEX.gold, fontSize: "19", fontWeight: "bold" },
  oneTitle: { x: 440, y: 24, textAnchor: "middle", fill: TONE_HEX.gold, fontSize: "19", fontWeight: "bold" },
  rootMap: {
    uniqueIdentifier: "fnb-sqrt",
    x: 210,
    y: 58,
    width: 460,
    height: 226,
    left: NUMBERS,
    right: ROOTS,
    lit: ["0", "1", "2", "3"],
  },
  twoStamp: { x: 350, y: 310, width: 180, tone: "coral" },
  oneStamp: { x: 350, y: 310, width: 180, tone: "teal" },
} as const;

/** Babak 2: "a number whose square is n" gives 1, 4 and 9 two values; keeping only the positive root makes √ a function. */
export function SquareRootScene({ frame, labels }: ActionProps) {
  const isSplit = frame > 30 && frame < 66;
  const createPositiveArrow = ([first, second]: [string, string], index: number): CreatePositiveArrowResult => ({
    from: first,
    to: second,
    progress: grow(frame, 4 + index * 5, 16 + index * 5),
    tone: isSplit && first !== "0" ? "coral" : "teal",
  });
  const positive: OvalArrow[] = map(POSITIVE, createPositiveArrow);
  const createNegativeArrow = ([first, second]: [string, string], index: number) => ({
    from: first,
    to: second,
    progress: Math.min(grow(frame, 20 + index * 5, 32 + index * 5), 1 - grow(frame, 62, 76)),
    tone: "coral" as const,
  });
  const negative: OvalArrow[] = map(NEGATIVE, createNegativeArrow);
  const twoStampProgress = grow(frame, 42, 50) * (1 - grow(frame, 62, 68));
  const oneStampProgress = grow(frame, 82, 92);
  const twoTitleOpacity = 1 - grow(frame, 62, 68);
  const oneTitleOpacity = grow(frame, 68, 76);
  const rootMapLitProgress = grow(frame, 80, 92);
  return (
    <Drawing.Canvas viewBox={FUNCTION_BASICS_VIEW} style={FULL_SIZE}>
      <Drawing.Text {...SQUARE_ROOT_SCENE.twoTitle} opacity={twoTitleOpacity}>
        {labels.sqrtTwoTitle}
      </Drawing.Text>
      <Drawing.Text {...SQUARE_ROOT_SCENE.oneTitle} opacity={oneTitleOpacity}>
        {labels.sqrtOneTitle}
      </Drawing.Text>
      <OvalMap
        {...SQUARE_ROOT_SCENE.rootMap}
        arrows={[...positive, ...negative]}
        leftLabel={labels.domainLabel}
        rightLabel={labels.codomainLabel}
        litProgress={rootMapLitProgress}
      />
      <Stamp {...SQUARE_ROOT_SCENE.twoStamp} text={labels.sqrtTwoStamp} progress={twoStampProgress} />
      <Stamp {...SQUARE_ROOT_SCENE.oneStamp} text={labels.sqrtOneStamp} progress={oneStampProgress} />
    </Drawing.Canvas>
  );
}
