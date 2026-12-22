"use client";

import React from "react";
import { map } from "lodash-es";
import { interpolate, spring, useVideoConfig } from "remotion";
import { ActionCaption, DRAWN_ACTION_VIEW, type SceneActionProps } from "./drawn-act-kit";
import { FULL_SIZE, STAGE_INK } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const WHITE = "#FFF";
const CENTERED_BOLD = { textAnchor: "middle", fontWeight: "bold" } as const;

const SETS = {
  firstOval: {
    cx: "245",
    cy: "175",
    r: "118",
    fill: "rgba(240,100,73,0.1)",
    stroke: STAGE_INK.coral,
    strokeWidth: "2.5",
  },
  firstName: { ...CENTERED_BOLD, x: "245", y: "42", fill: STAGE_INK.coral, fontSize: "18" },
  secondOval: {
    cx: "615",
    cy: "175",
    r: "118",
    fill: "rgba(73,182,198,0.1)",
    stroke: STAGE_INK.teal,
    strokeWidth: "2.5",
  },
  secondName: { ...CENTERED_BOLD, x: "615", y: "42", fill: STAGE_INK.teal, fontSize: "18" },
  caption: { y: "340", fontSize: "21" },
} as const;

const ARC = { fill: "none", strokeWidth: "2.5", strokeDasharray: "8 6" } as const;
const ARCS = {
  upper: { ...ARC, d: "M 215 150 Q 430 45 645 198", stroke: STAGE_INK.gold },
  lower: { ...ARC, d: "M 275 205 Q 430 305 585 150", stroke: STAGE_INK.teal },
} as const;

const MEMBER = { disc: { r: "30" }, letter: { ...CENTERED_BOLD, dy: "8", fill: WHITE, fontSize: "24" } } as const;
/** The a its twin slides onto, then the other letters: b on the left, b and a on the right. */
const FIRST_MEMBER = { letter: "a", at: "translate(215, 150)", color: STAGE_INK.coral } as const;
const OTHER_MEMBERS = [
  { letter: "b", at: "translate(275, 205)", color: STAGE_INK.teal },
  { letter: "b", at: "translate(585, 150)", color: STAGE_INK.teal },
  { letter: "a", at: "translate(645, 198)", color: STAGE_INK.coral },
] as const;

const TWIN = {
  disc: { r: "26", fill: STAGE_INK.coral, stroke: STAGE_INK.cream, strokeDasharray: "4 4", strokeWidth: "2" },
  letter: { textAnchor: "middle", dy: "8", fill: WHITE, fontSize: "20" },
} as const;
const TWIN_START = { x: 275, y: 110 } as const;
const TWIN_WAY = { x: -60, y: 40 } as const;

const VERDICT = {
  place: { transform: "translate(430, 175)" },
  plate: {
    x: "-46",
    y: "-22",
    width: "92",
    height: "44",
    rx: "22",
    fill: "#1f5c6e",
    stroke: STAGE_INK.gold,
    strokeWidth: "2",
  },
  text: { ...CENTERED_BOLD, dy: "7", fill: WHITE, fontSize: "20" },
} as const;

interface MemberDiscProps {
  readonly letter: string;
  readonly at: string;
  readonly color: string;
}

function MemberDisc({ letter, at, color }: MemberDiscProps) {
  return (
    <g transform={at}>
      <circle {...MEMBER.disc} fill={color} />
      <text {...MEMBER.letter}>{letter}</text>
    </g>
  );
}

/** The second a of the left set: it slides onto the first one and fades, for a set counts no member twice. */
function TwinMember({ frame }: Pick<SceneActionProps, "frame">) {
  const { fps } = useVideoConfig();
  const slide = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 13 } });
  const opacity = interpolate(frame, [26, 52], [1, 0], CLAMP);
  const place = `translate(${TWIN_START.x + slide * TWIN_WAY.x}, ${TWIN_START.y + slide * TWIN_WAY.y})`;
  return (
    <g transform={place} opacity={opacity}>
      <circle {...TWIN.disc} />
      <text {...TWIN.letter}>a</text>
    </g>
  );
}

const renderOtherMember = (member: MemberDiscProps) => <MemberDisc key={member.at} {...member} />;

/** Act 1: {a, a, b} and {b, a} have the same members, so they are the same set. */
export function TwoSetsAction({ frame, active, labels }: SceneActionProps) {
  const glow = interpolate(frame, [52, 85], [0, 1], CLAMP);
  const otherMembers = map(OTHER_MEMBERS, renderOtherMember);
  return (
    <Drawing.Canvas viewBox={DRAWN_ACTION_VIEW} style={FULL_SIZE}>
      <Drawing.Circle {...SETS.firstOval} />
      <Drawing.Text {...SETS.firstName}>{labels.containerA}</Drawing.Text>
      <Drawing.Circle {...SETS.secondOval} />
      <Drawing.Text {...SETS.secondName}>{labels.containerB}</Drawing.Text>
      <Drawing.Path {...ARCS.upper} opacity={glow} />
      <Drawing.Path {...ARCS.lower} opacity={glow} />
      <MemberDisc {...FIRST_MEMBER} />
      <TwinMember frame={frame} />
      {otherMembers}
      <Drawing.Group {...VERDICT.place} opacity={glow}>
        <Drawing.Rectangle {...VERDICT.plate} />
        <Drawing.Text {...VERDICT.text}>{labels.equality}</Drawing.Text>
      </Drawing.Group>
      <ActionCaption {...SETS.caption} text={active.caption} />
    </Drawing.Canvas>
  );
}
