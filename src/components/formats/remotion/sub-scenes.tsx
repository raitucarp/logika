"use client";

import React from "react";
import { interpolate } from "remotion";
import { ActCaption, DRAWN_ACT_VIEW, type SceneActProps } from "./drawn-act-kit";
import { FULL_SIZE, STAGE_INK } from "./stage-kit";

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const BOLD = { fontWeight: "bold" } as const;
const CENTERED_BOLD = { ...BOLD, textAnchor: "middle" } as const;
const LETTER = { ...CENTERED_BOLD, fontSize: "22" } as const;
const ON_COLOR = "#FFF";
const ON_GOLD = "#111";

interface LetterDiscProps {
  readonly letter: string;
  readonly cx: number;
  readonly cy: number;
  readonly color: string;
  readonly ink: string;
}

const LETTER_RADIUS = "20";
const LETTER_DROP = 7;

/** A member of a set: its letter on a coloured disc. */
function LetterDisc({ letter, cx, cy, color, ink }: LetterDiscProps) {
  const baseline = cy + LETTER_DROP;
  return (
    <>
      <circle cx={cx} cy={cy} r={LETTER_RADIUS} fill={color} />
      <text {...LETTER} x={cx} y={baseline} fill={ink}>
        {letter}
      </text>
    </>
  );
}

const NESTED = {
  ovalB: { cx: "430", cy: "170", r: "142", fill: "rgba(73,182,198,0.12)", stroke: STAGE_INK.teal, strokeWidth: "3" },
  nameB: { ...BOLD, x: "585", y: "68", fill: STAGE_INK.teal, fontSize: "22" },
  ovalA: { r: "78", fill: "rgba(240,100,73,0.2)", stroke: STAGE_INK.coral, strokeWidth: "3" },
  nameA: { ...CENTERED_BOLD, x: "0", y: "-92", fill: STAGE_INK.coral, fontSize: "20" },
  caption: { y: "344", fontSize: "22" },
} as const;
const MEMBERS = {
  a: { letter: "a", cx: -24, cy: 4, color: STAGE_INK.coral, ink: ON_COLOR },
  b: { letter: "b", cx: 24, cy: 4, color: STAGE_INK.gold, ink: ON_GOLD },
  c: { letter: "c", cx: 515, cy: 174, color: STAGE_INK.teal, ink: ON_COLOR },
} as const;

/** Act 1: A = {a, b} breathes inside B = {a, b, c}. */
export function NestedSubsetAct({ frame, active, t }: SceneActProps) {
  const pulse = interpolate(frame, [0, 50, 100], [1, 1.06, 1], CLAMP);
  const placeA = `translate(390, 170) scale(${pulse})`;
  return (
    <svg viewBox={DRAWN_ACT_VIEW} style={FULL_SIZE}>
      <circle {...NESTED.ovalB} />
      <text {...NESTED.nameB}>{t.setB}</text>
      <g transform={placeA}>
        <circle {...NESTED.ovalA} />
        <LetterDisc {...MEMBERS.a} />
        <LetterDisc {...MEMBERS.b} />
        <text {...NESTED.nameA}>{t.setA}</text>
      </g>
      <LetterDisc {...MEMBERS.c} />
      <ActCaption {...NESTED.caption} text={active.caption} />
    </svg>
  );
}

const MUTUAL = {
  ovalA: { cy: "168", r: "106", fill: "rgba(240,100,73,0.18)", stroke: STAGE_INK.coral, strokeWidth: "3" },
  ovalB: { cy: "168", r: "106", fill: "rgba(73,182,198,0.18)", stroke: STAGE_INK.teal, strokeWidth: "3" },
  relation: { ...CENTERED_BOLD, x: "430", y: "178", fill: ON_COLOR, fontSize: "34" },
  caption: { y: "340", fontSize: "21" },
} as const;
const MEETING_X = 430;
const NEARLY_ALIGNED = 12;

/** Act 2: two sets, each a subset of the other, slide onto each other until they are one. */
export function MutualSubsetAct({ frame, active, t }: SceneActProps) {
  const distance = interpolate(frame, [15, 75], [95, 0], CLAMP);
  const centreA = MEETING_X - distance;
  const centreB = MEETING_X + distance;
  const relationText = distance < NEARLY_ALIGNED ? t.equality : t.mutualSubset;
  return (
    <svg viewBox={DRAWN_ACT_VIEW} style={FULL_SIZE}>
      <circle {...MUTUAL.ovalA} cx={centreA} />
      <circle {...MUTUAL.ovalB} cx={centreB} />
      <text {...MUTUAL.relation}>{relationText}</text>
      <ActCaption {...MUTUAL.caption} text={active.caption} />
    </svg>
  );
}
