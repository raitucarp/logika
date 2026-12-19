"use client";

import React from "react";
import { map, max, range } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { patternOf } from "../labs/red-math";
import { BitSvg, CannonSvg, HUE, RED_VIEW, pulse } from "./red-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const COUNT = 12;
const X0 = 270;
const STEP = 46;
/** The three sets of the source's examples, and the frame each row's volley starts. */
const ROWS = [
  { key: "rowEvens", rule: { kind: "evens" as const }, start: 12, gap: 3 },
  { key: "rowEmpty", rule: { kind: "empty" as const }, start: 54, gap: 1.5 },
  { key: "rowAll", rule: { kind: "all" as const }, start: 74, gap: 1.2 },
];

const PATTERN_SCENE = {
  cannon: { y: 94 },
  rowText: { x: 40, fill: HUE.ink, fontSize: "17", fontWeight: "bold" },
  moreText: { x: X0 + COUNT * STEP + 4, fill: HUE.muted, fontSize: "18" },
  titleText: { x: 40, y: 30, fill: HUE.gold, fontSize: "19", fontWeight: "bold" },
  captionText: { x: 40, y: 98, fill: HUE.muted, fontSize: "15" },
  functionText: { x: 440, y: 308, textAnchor: "middle", fill: HUE.teal, fontSize: "18", fontWeight: "bold" },
} as const;

/** Babak 1: a set is played on the cannons, n fires iff n ∈ Z; the evens give 0101…, ∅ gives 000…, ℤ⁺ gives 111…. */
export function PatternScene({ frame, t }: ActProps) {
  const rows = map(ROWS, (r) => ({ ...r, bits: patternOf(r.rule, COUNT) }));
  const fireOf = (n: number) =>
    max(map(rows, ({ bits, start, gap }) => (bits[n - 1] === 1 ? pulse(frame - start - (n - 1) * gap) : 0))) ?? 0;

  const cannons = map(range(1, COUNT + 1), (n) => {
    const cannonX = X0 + (n - 1) * STEP + 14;
    return <CannonSvg key={n} x={cannonX} {...PATTERN_SCENE.cannon} n={n} fire={fireOf(n)} />;
  });
  const patternRows = map(rows, ({ start, bits, gap, key }, i) => {
    const y = 140 + i * 46;
    const shown = grow(frame, start - 4, start + 2);
    const patternBits = map(bits, (b, c) => {
      const patternBitOpacity = grow(frame, start + c * gap, start + c * gap + 4);
      return <BitSvg key={c} x={X0 + c * STEP} y={y} bit={b} opacity={patternBitOpacity} />;
    });
    const rowTextY = y + 19;
    const moreTextY = y + 19;
    return (
      <g key={key} opacity={shown}>
        <text {...PATTERN_SCENE.rowText} y={rowTextY}>
          {t[key]}
        </text>
        {patternBits}
        <text {...PATTERN_SCENE.moreText} y={moreTextY}>
          …
        </text>
      </g>
    );
  });
  const functionTextOpacity = grow(frame, 94, 102);
  return (
    <svg viewBox={RED_VIEW} style={FULL_SIZE}>
      <text {...PATTERN_SCENE.titleText}>{t.patternTitle}</text>
      <text {...PATTERN_SCENE.captionText}>{t.cannonsCaption}</text>
      {cannons}
      {patternRows}
      <text {...PATTERN_SCENE.functionText} opacity={functionTextOpacity}>
        {t.functionLine}
      </text>
    </svg>
  );
}
