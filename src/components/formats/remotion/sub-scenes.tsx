"use client";

import React from "react";
import { interpolate } from "remotion";
import { ActionCaption, DRAWN_ACTION_VIEW, type SceneActionProps } from "./drawn-act-kit";
import { FULL_SIZE, STAGE_INK } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const BOLD = { fontWeight: "bold" } as const;
const CENTERED_BOLD = { ...BOLD, textAnchor: "middle" } as const;
const LETTER = { ...CENTERED_BOLD, fontSize: "22" } as const;
const ON_COLOR = "#FFF";
const ON_GOLD = "#111";

interface LetterDiscProps {
  readonly letter: string;
  readonly centerX: number;
  readonly centerY: number;
  readonly color: string;
  readonly ink: string;
}

const LETTER_RADIUS = "20";
const LETTER_DROP = 7;

/** A member of a set: its letter on a coloured disc. */
function LetterDisc({ letter, centerX, centerY, color, ink }: LetterDiscProps) {
  const baseline = centerY + LETTER_DROP;
  return (
    <>
      <circle cx={centerX} cy={centerY} r={LETTER_RADIUS} fill={color} />
      <text {...LETTER} x={centerX} y={baseline} fill={ink}>
        {letter}
      </text>
    </>
  );
}

const NESTED = {
  secondOval: {
    cx: "430",
    cy: "170",
    r: "142",
    fill: "rgba(73,182,198,0.12)",
    stroke: STAGE_INK.teal,
    strokeWidth: "3",
  },
  secondName: { ...BOLD, x: "585", y: "68", fill: STAGE_INK.teal, fontSize: "22" },
  firstOval: { r: "78", fill: "rgba(240,100,73,0.2)", stroke: STAGE_INK.coral, strokeWidth: "3" },
  firstName: { ...CENTERED_BOLD, x: "0", y: "-92", fill: STAGE_INK.coral, fontSize: "20" },
  caption: { y: "344", fontSize: "22" },
} as const;
const MEMBERS = {
  first: { letter: "a", centerX: -24, centerY: 4, color: STAGE_INK.coral, ink: ON_COLOR },
  second: { letter: "b", centerX: 24, centerY: 4, color: STAGE_INK.gold, ink: ON_GOLD },
  third: { letter: "c", centerX: 515, centerY: 174, color: STAGE_INK.teal, ink: ON_COLOR },
} as const;

/** Act 1: A = {a, b} breathes inside B = {a, b, c}. */
export function NestedSubsetAction({ frame, active, labels }: SceneActionProps) {
  const pulse = interpolate(frame, [0, 50, 100], [1, 1.06, 1], CLAMP);
  const firstPlacement = `translate(390, 170) scale(${pulse})`;
  return (
    <Drawing.Canvas viewBox={DRAWN_ACTION_VIEW} style={FULL_SIZE}>
      <Drawing.Circle {...NESTED.secondOval} />
      <Drawing.Text {...NESTED.secondName}>{labels.setB}</Drawing.Text>
      <Drawing.Group transform={firstPlacement}>
        <Drawing.Circle {...NESTED.firstOval} />
        <LetterDisc {...MEMBERS.first} />
        <LetterDisc {...MEMBERS.second} />
        <Drawing.Text {...NESTED.firstName}>{labels.setA}</Drawing.Text>
      </Drawing.Group>
      <LetterDisc {...MEMBERS.third} />
      <ActionCaption {...NESTED.caption} text={active.caption} />
    </Drawing.Canvas>
  );
}

const MUTUAL = {
  firstOval: { cy: "168", r: "106", fill: "rgba(240,100,73,0.18)", stroke: STAGE_INK.coral, strokeWidth: "3" },
  secondOval: { cy: "168", r: "106", fill: "rgba(73,182,198,0.18)", stroke: STAGE_INK.teal, strokeWidth: "3" },
  relation: { ...CENTERED_BOLD, x: "430", y: "178", fill: ON_COLOR, fontSize: "34" },
  caption: { y: "340", fontSize: "21" },
} as const;
const MEETING_X = 430;
const NEARLY_ALIGNED = 12;

/** Act 2: two sets, each a subset of the other, slide onto each other until they are one. */
export function MutualSubsetAction({ frame, active, labels }: SceneActionProps) {
  const distance = interpolate(frame, [15, 75], [95, 0], CLAMP);
  const firstCenterX = MEETING_X - distance;
  const secondCenterX = MEETING_X + distance;
  const relationText = distance < NEARLY_ALIGNED ? labels.equality : labels.mutualSubset;
  return (
    <Drawing.Canvas viewBox={DRAWN_ACTION_VIEW} style={FULL_SIZE}>
      <Drawing.Circle {...MUTUAL.firstOval} cx={firstCenterX} />
      <Drawing.Circle {...MUTUAL.secondOval} cx={secondCenterX} />
      <Drawing.Text {...MUTUAL.relation}>{relationText}</Drawing.Text>
      <ActionCaption {...MUTUAL.caption} text={active.caption} />
    </Drawing.Canvas>
  );
}
