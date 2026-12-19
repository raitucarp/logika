"use client";

import React from "react";
import { ActCaption, DRAWN_ACT_VIEW, type SceneActProps } from "./drawn-act-kit";
import { FULL_SIZE, STAGE_INK } from "./stage-kit";

export const UNI_BACKGROUND = "#0d161f";

const CENTERED = { textAnchor: "middle" } as const;
const BOLD_WHITE = { ...CENTERED, fill: "#fff", fontWeight: "bold" } as const;

const UNION = {
  ovalA: { cy: "168", r: "112", fill: "rgba(240,100,73,0.28)", stroke: STAGE_INK.coral, strokeWidth: "3" },
  ovalB: { cy: "168", r: "112", fill: "rgba(73,182,198,0.28)", stroke: STAGE_INK.teal, strokeWidth: "3" },
  onlyA: { ...BOLD_WHITE, x: "295", y: "176", fontSize: "28" },
  shared: { ...CENTERED, x: "430", y: "176", fill: STAGE_INK.gold, fontSize: "30", fontWeight: "bold" },
  onlyB: { ...BOLD_WHITE, x: "565", y: "176", fontSize: "28" },
  caption: { y: "336", fontSize: "22" },
} as const;

/** Act 1: A and B slide together; everything in either belongs to the union. */
export function UnionAct({ frame, active, t }: SceneActProps) {
  const approach = Math.min(1, frame / 50) * 30;
  const centreA = 330 + approach;
  const centreB = 530 - approach;
  return (
    <svg viewBox={DRAWN_ACT_VIEW} style={FULL_SIZE}>
      <circle {...UNION.ovalA} cx={centreA} />
      <circle {...UNION.ovalB} cx={centreB} />
      <text {...UNION.onlyA}>{t.unionOnlyA}</text>
      <text {...UNION.shared}>a</text>
      <text {...UNION.onlyB}>{t.unionOnlyB}</text>
      <ActCaption {...UNION.caption} text={active.caption} />
    </svg>
  );
}

const INTERSECTION = {
  ovalA: { cy: "164", r: "108", fill: "rgba(240,100,73,0.12)", stroke: STAGE_INK.coral, strokeWidth: "2.5" },
  ovalB: { cy: "164", r: "108", fill: "rgba(73,182,198,0.12)", stroke: STAGE_INK.teal, strokeWidth: "2.5" },
  core: { cx: "430", cy: "164", r: "46", fill: "rgba(235,193,99,0.34)", stroke: STAGE_INK.gold, strokeWidth: "3" },
  coreText: { ...BOLD_WHITE, x: "430", y: "173", fontSize: "26" },
  caption: { y: "336", fontSize: "21" },
} as const;

/** Act 2: A and B sway; only what lies in both stays lit. */
export function IntersectionAct({ frame, active, t }: SceneActProps) {
  const sway = Math.sin((frame / 30) * Math.PI) * 18;
  const centreA = 365 - sway;
  const centreB = 495 + sway;
  return (
    <svg viewBox={DRAWN_ACT_VIEW} style={FULL_SIZE}>
      <circle {...INTERSECTION.ovalA} cx={centreA} />
      <circle {...INTERSECTION.ovalB} cx={centreB} />
      <circle {...INTERSECTION.core} />
      <text {...INTERSECTION.coreText}>{t.intersection}</text>
      <ActCaption {...INTERSECTION.caption} text={active.caption} />
    </svg>
  );
}

const DIFFERENCE = {
  ovalA: { cx: "360", cy: "164", r: "110", fill: "rgba(240,100,73,0.34)", stroke: STAGE_INK.coral, strokeWidth: "3.5" },
  ovalB: { cx: "500", cy: "164", r: "110", fill: UNI_BACKGROUND, stroke: STAGE_INK.teal, strokeWidth: "2.5", strokeDasharray: "8 6" },
  kept: { ...BOLD_WHITE, x: "308", y: "174", fontSize: "34" },
  removed: { ...CENTERED, x: "430", y: "174", fill: "rgba(255,255,255,0.35)", fontSize: "22" },
  outside: { ...CENTERED, x: "556", y: "174", fill: "rgba(73,182,198,0.55)", fontSize: "24" },
  caption: { y: "336", fontSize: "22" },
} as const;

/** Act 3: B is cut out of A like a hole; only the part of A outside it is left. */
export function DifferenceAct({ active, t }: SceneActProps) {
  return (
    <svg viewBox={DRAWN_ACT_VIEW} style={FULL_SIZE}>
      <circle {...DIFFERENCE.ovalA} />
      <circle {...DIFFERENCE.ovalB} />
      <text {...DIFFERENCE.kept}>a</text>
      <text {...DIFFERENCE.removed}>{t.differenceRemoved}</text>
      <text {...DIFFERENCE.outside}>d</text>
      <ActCaption {...DIFFERENCE.caption} text={active.caption} />
    </svg>
  );
}
