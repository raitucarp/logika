"use client";

import React from "react";
import { ActionCaption, DRAWN_ACTION_VIEW, type SceneActionProps } from "./drawn-act-kit";
import { FULL_SIZE, STAGE_INK } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

export const UNIFORM_BACKGROUND = "#0d161f";

const CENTERED = { textAnchor: "middle" } as const;
const BOLD_WHITE = { ...CENTERED, fill: "#fff", fontWeight: "bold" } as const;

const UNION = {
  firstOval: { cy: "168", r: "112", fill: "rgba(240,100,73,0.28)", stroke: STAGE_INK.coral, strokeWidth: "3" },
  secondOval: { cy: "168", r: "112", fill: "rgba(73,182,198,0.28)", stroke: STAGE_INK.teal, strokeWidth: "3" },
  onlyFirst: { ...BOLD_WHITE, x: "295", y: "176", fontSize: "28" },
  shared: { ...CENTERED, x: "430", y: "176", fill: STAGE_INK.gold, fontSize: "30", fontWeight: "bold" },
  onlySecond: { ...BOLD_WHITE, x: "565", y: "176", fontSize: "28" },
  caption: { y: "336", fontSize: "22" },
} as const;

/** Act 1: A and B slide together; everything in either belongs to the union. */
export function UnionAction({ frame, active, labels }: SceneActionProps) {
  const approach = Math.min(1, frame / 50) * 30;
  const firstCenterX = 330 + approach;
  const secondCenterX = 530 - approach;
  return (
    <Drawing.Canvas viewBox={DRAWN_ACTION_VIEW} style={FULL_SIZE}>
      <Drawing.Circle {...UNION.firstOval} cx={firstCenterX} />
      <Drawing.Circle {...UNION.secondOval} cx={secondCenterX} />
      <Drawing.Text {...UNION.onlyFirst}>{labels.unionOnlyA}</Drawing.Text>
      <Drawing.Text {...UNION.shared}>a</Drawing.Text>
      <Drawing.Text {...UNION.onlySecond}>{labels.unionOnlyB}</Drawing.Text>
      <ActionCaption {...UNION.caption} text={active.caption} />
    </Drawing.Canvas>
  );
}

const INTERSECTION = {
  firstOval: { cy: "164", r: "108", fill: "rgba(240,100,73,0.12)", stroke: STAGE_INK.coral, strokeWidth: "2.5" },
  secondOval: { cy: "164", r: "108", fill: "rgba(73,182,198,0.12)", stroke: STAGE_INK.teal, strokeWidth: "2.5" },
  core: { cx: "430", cy: "164", r: "46", fill: "rgba(235,193,99,0.34)", stroke: STAGE_INK.gold, strokeWidth: "3" },
  coreText: { ...BOLD_WHITE, x: "430", y: "173", fontSize: "26" },
  caption: { y: "336", fontSize: "21" },
} as const;

/** Act 2: A and B sway; only what lies in both stays lit. */
export function IntersectionAction({ frame, active, labels }: SceneActionProps) {
  const sway = Math.sin((frame / 30) * Math.PI) * 18;
  const firstCenterX = 365 - sway;
  const secondCenterX = 495 + sway;
  return (
    <Drawing.Canvas viewBox={DRAWN_ACTION_VIEW} style={FULL_SIZE}>
      <Drawing.Circle {...INTERSECTION.firstOval} cx={firstCenterX} />
      <Drawing.Circle {...INTERSECTION.secondOval} cx={secondCenterX} />
      <Drawing.Circle {...INTERSECTION.core} />
      <Drawing.Text {...INTERSECTION.coreText}>{labels.intersection}</Drawing.Text>
      <ActionCaption {...INTERSECTION.caption} text={active.caption} />
    </Drawing.Canvas>
  );
}

const DIFFERENCE = {
  firstOval: {
    cx: "360",
    cy: "164",
    r: "110",
    fill: "rgba(240,100,73,0.34)",
    stroke: STAGE_INK.coral,
    strokeWidth: "3.5",
  },
  secondOval: {
    cx: "500",
    cy: "164",
    r: "110",
    fill: UNIFORM_BACKGROUND,
    stroke: STAGE_INK.teal,
    strokeWidth: "2.5",
    strokeDasharray: "8 6",
  },
  kept: { ...BOLD_WHITE, x: "308", y: "174", fontSize: "34" },
  removed: { ...CENTERED, x: "430", y: "174", fill: "rgba(255,255,255,0.35)", fontSize: "22" },
  outside: { ...CENTERED, x: "556", y: "174", fill: "rgba(73,182,198,0.55)", fontSize: "24" },
  caption: { y: "336", fontSize: "22" },
} as const;

/** Act 3: B is cut out of A like a hole; only the part of A outside it is left. */
export function DifferenceAction({ active, labels }: SceneActionProps) {
  return (
    <Drawing.Canvas viewBox={DRAWN_ACTION_VIEW} style={FULL_SIZE}>
      <Drawing.Circle {...DIFFERENCE.firstOval} />
      <Drawing.Circle {...DIFFERENCE.secondOval} />
      <Drawing.Text {...DIFFERENCE.kept}>a</Drawing.Text>
      <Drawing.Text {...DIFFERENCE.removed}>{labels.differenceRemoved}</Drawing.Text>
      <Drawing.Text {...DIFFERENCE.outside}>d</Drawing.Text>
      <ActionCaption {...DIFFERENCE.caption} text={active.caption} />
    </Drawing.Canvas>
  );
}
