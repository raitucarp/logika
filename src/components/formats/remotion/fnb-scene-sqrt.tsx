"use client";

import React from "react";
import { map } from "lodash-es";
import { TONE_HEX, grow } from "./prop-scene-kit";
import { Stamp } from "./tre-scene-kit";
import { FNB_VIEW, OvalMap, type OvalArrow } from "./fnb-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const NUMS = ["0", "1", "4", "9"];
const ROOTS = ["−3", "−2", "−1", "0", "1", "2", "3"];
/** n ↦ the positive root (kept) and n ↦ the negative root (taken away later). */
const POSITIVE: [string, string][] = [["0", "0"], ["1", "1"], ["4", "2"], ["9", "3"]];
const NEGATIVE: [string, string][] = [["1", "−1"], ["4", "−2"], ["9", "−3"]];

/** Babak 2: "a number whose square is n" gives 1, 4 and 9 two values; keeping only the positive root makes √ a function. */
export function SqrtScene({ frame, t }: ActProps) {
  const isSplit = frame > 30 && frame < 66;
  const positive: OvalArrow[] = map(POSITIVE, ([a, b], i) => ({ from: a, to: b, p: grow(frame, 4 + i * 5, 16 + i * 5), tone: isSplit && a !== "0" ? "coral" : "teal" }));
  const negative: OvalArrow[] = map(NEGATIVE, ([a, b], i) => ({
    from: a, to: b, p: Math.min(grow(frame, 20 + i * 5, 32 + i * 5), 1 - grow(frame, 62, 76)), tone: "coral" as const,
  }));
  const twoP = grow(frame, 42, 50) * (1 - grow(frame, 62, 68));
  const oneP = grow(frame, 82, 92);
  return (
    <svg viewBox={FNB_VIEW} style={FULL_SIZE}>
      <text x={440} y={24} textAnchor="middle" fill={TONE_HEX.gold} fontSize="19" fontWeight="bold" opacity={1 - grow(frame, 62, 68)}>{t.sqrtTwoTitle}</text>
      <text x={440} y={24} textAnchor="middle" fill={TONE_HEX.gold} fontSize="19" fontWeight="bold" opacity={grow(frame, 68, 76)}>{t.sqrtOneTitle}</text>
      <OvalMap
        uid="fnb-sqrt"
        x={210}
        y={58}
        width={460}
        height={226}
        left={NUMS}
        right={ROOTS}
        arrows={[...positive, ...negative]}
        leftLabel={t.domainLabel}
        rightLabel={t.codomainLabel}
        lit={["0", "1", "2", "3"]}
        litP={grow(frame, 80, 92)}
      />
      <Stamp x={350} y={310} width={180} text={t.sqrtTwoStamp} tone="coral" p={twoP} />
      <Stamp x={350} y={310} width={180} text={t.sqrtOneStamp} tone="teal" p={oneP} />
    </svg>
  );
}
