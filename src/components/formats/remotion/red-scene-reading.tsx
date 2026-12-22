"use client";

import React from "react";
import { filter, map, range } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { fill } from "../labs/inverse-math-text";
import { patternOf } from "../labs/red-math";
import { BitSvg, CannonSvg, HUE, RED_VIEW, exampleOf, plainSet, pulse } from "./red-scene-kit";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import type { Bit } from "../labs/red-math";
import * as Drawing from "@/components/ui/Drawing";

const COUNT = 12;
const X0 = 270;
const STEP = 46;
const FIRE_AT = 8;
const GAP = 2.5;

const READING_SCENE = {
  cannon: { y: 94 },
  ringCircle: { cy: 153, r: 22, fill: "none", stroke: HUE.teal, strokeWidth: "2.5" },
  readBit: { y: 140 },
  titleText: { x: 40, y: 30, fill: HUE.gold, fontSize: "19", fontWeight: "bold" },
  sheetText: { x: 40, y: 159, fill: HUE.ink, fontSize: "17", fontWeight: "bold" },
  moreText: { x: X0 + COUNT * STEP + 4, y: 159, fill: HUE.muted, fontSize: "18" },
  readText: { x: 440, y: 218, textAnchor: "middle", fill: HUE.teal, fontSize: "21", fontWeight: "bold" },
  matchText: { x: 440, y: 256, textAnchor: "middle", fill: HUE.gold, fontSize: "18", fontWeight: "bold" },
  ontoText: { x: 440, y: 292, textAnchor: "middle", fill: HUE.ink, fontSize: "17" },
} as const;

/** Babak 2: Kak Ros writes down a pattern s; the cannons that fired are read back into Z = {n : s(n) = 1}, and f(Z) = s. */
export function ReadingScene({ frame, labels }: ActionProps) {
  const { readPeriod } = exampleOf(labels);
  const bits = patternOf({ kind: "periodic", period: readPeriod }, COUNT);
  const hasCannonFired = (index: number) => bits[index - 1] === 1;
  const members = filter(range(1, COUNT + 1), hasCannonFired);
  const circled = grow(frame, 48, 60);
  const set = plainSet(members, true);
  const renderCannon = (index: number) => {
    const cannonFire = bits[index - 1] === 1 ? pulse(frame - FIRE_AT - (index - 1) * GAP) : 0;
    const cannonX = X0 + (index - 1) * STEP + 14;
    return <CannonSvg key={index} x={cannonX} {...READING_SCENE.cannon} cannonNumber={index} fire={cannonFire} />;
  };

  const cannons = map(range(1, COUNT + 1), renderCannon);
  const renderBit = (bit: Bit, index: number) => {
    const ringCircleCenterX = X0 + index * STEP + 18;
    const setRing =
      bit === 1 ? <Drawing.Circle cx={ringCircleCenterX} {...READING_SCENE.ringCircle} opacity={circled} /> : null;
    const readBitOpacity = grow(frame, FIRE_AT + index * GAP, FIRE_AT + index * GAP + 4);
    return (
      <Drawing.Group key={index}>
        <BitSvg x={X0 + index * STEP} {...READING_SCENE.readBit} bit={bit} opacity={readBitOpacity} />
        {setRing}
      </Drawing.Group>
    );
  };
  const readBits = map(bits, renderBit);
  const readTextOpacity = grow(frame, 60, 70);
  const matchTextOpacity = grow(frame, 74, 82);
  const ontoTextOpacity = grow(frame, 88, 96);
  return (
    <Drawing.Canvas viewBox={RED_VIEW} style={FULL_SIZE}>
      <Drawing.Text {...READING_SCENE.titleText}>{labels.readTitle}</Drawing.Text>
      {cannons}
      <Drawing.Text {...READING_SCENE.sheetText}>{labels.sheetLabel}</Drawing.Text>
      {readBits}
      <Drawing.Text {...READING_SCENE.moreText}>…</Drawing.Text>
      <Drawing.Text {...READING_SCENE.readText} opacity={readTextOpacity}>
        {fill(labels.readLine ?? "", { set })}
      </Drawing.Text>
      <Drawing.Text {...READING_SCENE.matchText} opacity={matchTextOpacity}>
        {labels.matchLine}
      </Drawing.Text>
      <Drawing.Text {...READING_SCENE.ontoText} opacity={ontoTextOpacity}>
        {labels.ontoLine}
      </Drawing.Text>
    </Drawing.Canvas>
  );
}
