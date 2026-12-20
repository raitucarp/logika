import React from "react";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { INK, NO_OUTLINE, washOf } from "./inks";

const APART = {
  leftPond: { cx: "34", cy: "42", r: "20", stroke: INK.primary, strokeWidth: "2.1", fill: washOf(INK.primary, 12) },
  rightPond: {
    cx: "86",
    cy: "42",
    r: "20",
    stroke: INK.secondary,
    strokeWidth: "2.1",
    fill: washOf(INK.secondary, 12),
  },
  boundary: { x1: "60", y1: "22", x2: "60", y2: "62", stroke: INK.border, strokeWidth: "1.2", strokeDasharray: "3 3" },
} as const;

const PondsApart = () => (
  <>
    <circle {...APART.leftPond} />
    <circle {...APART.rightPond} />
    <line {...APART.boundary} />
  </>
);

const JOINED = {
  water: {
    d: "M36 22 A20 20 0 1 0 36 62 H84 A20 20 0 1 0 84 22 Z",
    stroke: INK.secondary,
    strokeWidth: "2.2",
    fill: washOf(INK.secondary, 18),
  },
  leftFish: { cx: "36", cy: "42", r: "4.5", fill: INK.primary, stroke: NO_OUTLINE },
  middleFish: { cx: "60", cy: "42", r: "4.5", fill: INK.gold, stroke: NO_OUTLINE },
  rightFish: { cx: "84", cy: "42", r: "4.5", fill: INK.secondary, stroke: NO_OUTLINE },
} as const;

/** The union: both ponds as one water. */
const PondsJoined = () => (
  <>
    <path {...JOINED.water} />
    <circle {...JOINED.leftFish} />
    <circle {...JOINED.middleFish} />
    <circle {...JOINED.rightFish} />
  </>
);

const OVERLAP = {
  leftPond: { cx: "46", cy: "42", r: "22", stroke: INK.primary, strokeWidth: "1.9" },
  rightPond: { cx: "74", cy: "42", r: "22", stroke: INK.secondary, strokeWidth: "1.9" },
  sharedWater: {
    d: "M60 24 A22 22 0 0 1 60 60 A22 22 0 0 1 60 24 Z",
    fill: INK.gold,
    opacity: "0.72",
    stroke: NO_OUTLINE,
  },
  sharedFish: { cx: "60", cy: "42", r: "4.5", fill: "#fff", stroke: NO_OUTLINE },
} as const;

/** The intersection: only the water both ponds share. */
const PondsOverlapping = () => (
  <>
    <circle {...OVERLAP.leftPond} />
    <circle {...OVERLAP.rightPond} />
    <path {...OVERLAP.sharedWater} />
    <circle {...OVERLAP.sharedFish} />
  </>
);

const FAMILY = {
  firstPond: { cx: "28", cy: "36", r: "14", stroke: INK.primary, strokeWidth: "1.9" },
  secondPond: { cx: "60", cy: "28", r: "14", stroke: INK.secondary, strokeWidth: "1.9" },
  thirdPond: { cx: "92", cy: "36", r: "14", stroke: INK.gold, strokeWidth: "1.9" },
  channels: { d: "M36 48 L56 62 M60 42 V60 M84 48 L64 62", stroke: INK.soft, strokeWidth: "1.4" },
  outlet: { cx: "60", cy: "64", r: "6", fill: INK.secondary, stroke: NO_OUTLINE },
} as const;

/** A whole family of ponds flowing into one. */
const PondFamily = () => (
  <>
    <circle {...FAMILY.firstPond} />
    <circle {...FAMILY.secondPond} />
    <circle {...FAMILY.thirdPond} />
    <path {...FAMILY.channels} />
    <circle {...FAMILY.outlet} />
  </>
);

const DIFFERENCE = {
  keptPond: { cx: "46", cy: "42", r: "22", stroke: INK.primary, strokeWidth: "2.1", fill: washOf(INK.primary, 20) },
  removedPond: {
    cx: "74",
    cy: "42",
    r: "22",
    stroke: INK.secondary,
    strokeWidth: "1.8",
    strokeDasharray: "3 2",
    fill: INK.paper,
  },
  sluice: { x1: "60", y1: "16", x2: "60", y2: "68", stroke: INK.gold, strokeWidth: "2.6", strokeLinecap: "round" },
} as const;

/** The difference: one pond with the other's water taken out. */
const PondDifference = () => (
  <>
    <circle {...DIFFERENCE.keptPond} />
    <circle {...DIFFERENCE.removedPond} />
    <line {...DIFFERENCE.sluice} />
  </>
);

const whenOne = () => <PondsApart />;
const whenTwo = () => <PondsJoined />;
const whenThree = () => <PondsOverlapping />;
const whenFour = () => <PondFamily />;
const otherwisePondDifference = () => <PondDifference />;

export const TwinPondsDiagram = ({ stepNumber }: DiagramStepProps) =>
  match(stepNumber)
    .with(1, whenOne)
    .with(2, whenTwo)
    .with(3, whenThree)
    .with(4, whenFour)
    .otherwise(otherwisePondDifference);
