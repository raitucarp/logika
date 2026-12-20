import React from "react";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { INK, NO_OUTLINE, washOf } from "./inks";

const NESTED_RINGS = {
  outerSet: { cx: "60", cy: "42", r: "30", stroke: INK.secondary, strokeWidth: "2.1", fill: washOf(INK.secondary, 10) },
  innerSet: { cx: "60", cy: "42", r: "17", stroke: INK.gold, strokeWidth: "2", fill: washOf(INK.gold, 14) },
  ticks: {
    d: "M60 12 V24 M60 60 V72 M30 42 H42 M78 42 H90",
    stroke: INK.secondary,
    strokeWidth: "1.2",
    opacity: "0.6",
  },
} as const;

/** One set wholly inside another. */
const NestedRings = () => (
  <>
    <circle {...NESTED_RINGS.outerSet} />
    <circle {...NESTED_RINGS.innerSet} />
    <path {...NESTED_RINGS.ticks} />
  </>
);

const MUTUAL_RINGS = {
  firstSet: { cx: "55", cy: "42", r: "24", stroke: INK.primary, strokeWidth: "2" },
  secondSet: { cx: "65", cy: "42", r: "24", stroke: INK.secondary, strokeWidth: "2", strokeDasharray: "4 2" },
  bothWays: { d: "M48 42 H72 M52 38 L47 42 L52 46 M68 38 L73 42 L68 46", stroke: INK.gold, strokeWidth: "1.8" },
} as const;

/** Two sets that each contain the other. */
const MutualRings = () => (
  <>
    <circle {...MUTUAL_RINGS.firstSet} />
    <circle {...MUTUAL_RINGS.secondSet} />
    <path {...MUTUAL_RINGS.bothWays} />
  </>
);

const MEMBER_AND_SUBSET = {
  member: { cx: "34", cy: "44", r: "8", fill: INK.gold, stroke: INK.strong, strokeWidth: "1.4" },
  memberText: {
    x: "34",
    y: "68",
    textAnchor: "middle",
    fill: INK.soft,
    fontSize: "10",
    fontWeight: "bold",
    stroke: NO_OUTLINE,
  },
  bowl: {
    d: "M66 36 Q66 56 84 56 Q102 56 102 36 Q84 44 66 36 Z",
    stroke: INK.secondary,
    strokeWidth: "2",
    fill: washOf(INK.secondary, 14),
  },
  onlyMember: { cx: "84", cy: "41", r: "7", fill: INK.gold, stroke: NO_OUTLINE },
  subsetText: {
    x: "84",
    y: "68",
    textAnchor: "middle",
    fill: INK.secondary,
    fontSize: "10",
    fontWeight: "bold",
    stroke: NO_OUTLINE,
  },
} as const;

/** A member x beside the set {x} that holds only it. */
const MemberAndSubset = () => (
  <>
    <circle {...MEMBER_AND_SUBSET.member} />
    <text {...MEMBER_AND_SUBSET.memberText}>x ∈ A</text>
    <path {...MEMBER_AND_SUBSET.bowl} />
    <circle {...MEMBER_AND_SUBSET.onlyMember} />
    <text {...MEMBER_AND_SUBSET.subsetText}>{"{x} ⊆ A"}</text>
  </>
);

const PETAL_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];
const FLOWER = { x: 60, y: 44, petalReachX: 23, petalReachY: 18 };

const OPEN_LOTUS = {
  petal: { rx: "8", ry: "4.5", stroke: INK.primary, strokeWidth: "1.6", fill: washOf(INK.primary, 16) },
  heart: { cx: "60", cy: "44", r: "9", fill: INK.gold, stroke: NO_OUTLINE },
} as const;

const renderPetal = (angle: number) => {
  const radians = (angle * Math.PI) / 180;
  const petalX = FLOWER.x + Math.cos(radians) * FLOWER.petalReachX;
  const petalY = FLOWER.y + Math.sin(radians) * FLOWER.petalReachY;
  const petalTransform = `rotate(${angle} ${petalX} ${petalY})`;
  return <ellipse key={angle} cx={petalX} cy={petalY} {...OPEN_LOTUS.petal} transform={petalTransform} />;
};

/** Eight petals round the heart: the eight subsets of a set of three. */
function OpenLotus() {
  const petals = map(PETAL_ANGLES, renderPetal);
  return (
    <>
      <circle {...OPEN_LOTUS.heart} />
      {petals}
    </>
  );
}

const whenOne = () => <NestedRings />;
const whenTwo = () => <MutualRings />;
const whenThree = () => <MemberAndSubset />;
const otherwiseOpenLotus = () => <OpenLotus />;

export const LotusNestDiagram = ({ stepNumber }: DiagramStepProps) =>
  match(stepNumber).with(1, whenOne).with(2, whenTwo).with(3, whenThree).otherwise(otherwiseOpenLotus);
