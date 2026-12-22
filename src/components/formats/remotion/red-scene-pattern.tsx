"use client";

import React from "react";
import { map, max, range } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { patternOf } from "../labs/red-math";
import { BitSvg, CannonSvg, HUE, RED_VIEW, pulse } from "./red-scene-kit";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import type { Bit } from "../labs/red-math";
import * as Drawing from "@/components/ui/Drawing";

interface PatternRow {
  key: string;
  rule: { kind: "evens" } | { kind: "empty" } | { kind: "all" };
  start: number;
  gap: number;
}

interface MeasureRowPulseInput {
  bits: Bit[];
  start: number;
  gap: number;
}

interface RenderPatternRowInput {
  start: number;
  bits: Bit[];
  gap: number;
  key: string;
}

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

const createRow = (row: PatternRow) => ({
  ...row,
  bits: patternOf(row.rule, COUNT),
});

/** Babak 1: a set is played on the cannons, n fires iff n ∈ Z; the evens give 0101…, ∅ gives 000…, ℤ⁺ gives 111…. */
export function PatternScene({ frame, labels }: ActionProps) {
  const rows = map(ROWS, createRow);
  const fireOf = (cannonNumber: number) => {
    const measureRowPulse = ({ bits, start, gap }: MeasureRowPulseInput) =>
      bits[cannonNumber - 1] === 1 ? pulse(frame - start - (cannonNumber - 1) * gap) : 0;
    return max(map(rows, measureRowPulse)) ?? 0;
  };
  const renderCannon = (index: number) => {
    const cannonX = X0 + (index - 1) * STEP + 14;
    return <CannonSvg key={index} x={cannonX} {...PATTERN_SCENE.cannon} cannonNumber={index} fire={fireOf(index)} />;
  };

  const cannons = map(range(1, COUNT + 1), renderCannon);
  const renderPatternRow = ({ start, bits, gap, key }: RenderPatternRowInput, index: number) => {
    const y = 140 + index * 46;
    const shown = grow(frame, start - 4, start + 2);
    const renderPatternBit = (bit: Bit, index: number) => {
      const patternBitOpacity = grow(frame, start + index * gap, start + index * gap + 4);
      return <BitSvg key={index} x={X0 + index * STEP} y={y} bit={bit} opacity={patternBitOpacity} />;
    };
    const patternBits = map(bits, renderPatternBit);
    const rowTextY = y + 19;
    const moreTextY = y + 19;
    return (
      <Drawing.Group key={key} opacity={shown}>
        <Drawing.Text {...PATTERN_SCENE.rowText} y={rowTextY}>
          {labels[key]}
        </Drawing.Text>
        {patternBits}
        <Drawing.Text {...PATTERN_SCENE.moreText} y={moreTextY}>
          …
        </Drawing.Text>
      </Drawing.Group>
    );
  };
  const patternRows = map(rows, renderPatternRow);
  const functionTextOpacity = grow(frame, 94, 102);
  return (
    <Drawing.Canvas viewBox={RED_VIEW} style={FULL_SIZE}>
      <Drawing.Text {...PATTERN_SCENE.titleText}>{labels.patternTitle}</Drawing.Text>
      <Drawing.Text {...PATTERN_SCENE.captionText}>{labels.cannonsCaption}</Drawing.Text>
      {cannons}
      {patternRows}
      <Drawing.Text {...PATTERN_SCENE.functionText} opacity={functionTextOpacity}>
        {labels.functionLine}
      </Drawing.Text>
    </Drawing.Canvas>
  );
}
