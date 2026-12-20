import React from "react";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { INK, NO_OUTLINE, washOf } from "./inks";
import { NestedShelf, SelfMirror, SieveGate } from "./mirror-vortex-parts";

const TWIN_MIRRORS = {
  leftMirror: {
    x: "12",
    y: "14",
    width: "6",
    height: "56",
    rx: "2",
    stroke: INK.soft,
    strokeWidth: "1.6",
    fill: washOf(INK.secondary, 20),
  },
  rightMirror: {
    x: "102",
    y: "14",
    width: "6",
    height: "56",
    rx: "2",
    stroke: INK.soft,
    strokeWidth: "1.6",
    fill: washOf(INK.secondary, 20),
  },
  ring: { cx: "60", cy: "42", r: "18", stroke: INK.gold, strokeWidth: "2.2" },
  centerBall: { cx: "60", cy: "42", r: "5", fill: INK.secondary, stroke: NO_OUTLINE },
  rightBall: { cx: "88", cy: "42", r: "5", fill: INK.primary, stroke: NO_OUTLINE },
  routes: { d: "M66 36 Q76 28 84 36 M82 48 Q72 56 64 48", stroke: INK.primary, strokeWidth: "1.5" },
  routeHeads: { d: "M81 33 L84 36 L80 37 M67 51 L64 48 L68 47", stroke: INK.primary, strokeWidth: "1.5" },
} as const;

function TwinMirrors() {
  return (
    <>
      <rect {...TWIN_MIRRORS.leftMirror} />
      <rect {...TWIN_MIRRORS.rightMirror} />
      <circle {...TWIN_MIRRORS.ring} />
      <circle {...TWIN_MIRRORS.centerBall} />
      <circle {...TWIN_MIRRORS.rightBall} />
      <path {...TWIN_MIRRORS.routes} />
      <path {...TWIN_MIRRORS.routeHeads} />
    </>
  );
}

const FENCED_HARBOR = {
  fence: {
    cx: "46",
    cy: "42",
    r: "26",
    stroke: INK.secondary,
    strokeWidth: "2.1",
    strokeDasharray: "4 3",
    fill: washOf(INK.secondary, 10),
  },
  setName: { x: "24", y: "20", fill: INK.secondary, fontSize: "11", fontWeight: "bold", stroke: NO_OUTLINE },
  firstMember: { cx: "38", cy: "36", r: "4", fill: INK.gold, stroke: NO_OUTLINE },
  secondMember: { cx: "52", cy: "50", r: "4", fill: INK.gold, stroke: NO_OUTLINE },
  thirdMember: { cx: "54", cy: "32", r: "4", fill: INK.primary, stroke: NO_OUTLINE },
  route: { d: "M58 48 Q76 60 92 50", stroke: INK.gold, strokeWidth: "1.6" },
  harbor: {
    x: "88",
    y: "36",
    width: "20",
    height: "16",
    rx: "4",
    stroke: INK.gold,
    strokeWidth: "2",
    fill: washOf(INK.gold, 22),
  },
} as const;

function FencedHarbor() {
  return (
    <>
      <circle {...FENCED_HARBOR.fence} />
      <text {...FENCED_HARBOR.setName}>A</text>
      <circle {...FENCED_HARBOR.firstMember} />
      <circle {...FENCED_HARBOR.secondMember} />
      <circle {...FENCED_HARBOR.thirdMember} />
      <path {...FENCED_HARBOR.route} />
      <rect {...FENCED_HARBOR.harbor} />
    </>
  );
}

const whenOne = () => <NestedShelf />;
const whenTwo = () => <SelfMirror />;
const whenThree = () => <SieveGate />;
const whenFour = () => <TwinMirrors />;
const otherwiseFencedHarbor = () => <FencedHarbor />;

export function MirrorVortexDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, whenOne)
    .with(2, whenTwo)
    .with(3, whenThree)
    .with(4, whenFour)
    .otherwise(otherwiseFencedHarbor);
}
