import React from "react";
import { map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { INK, NO_OUTLINE } from "./inks";
import { FLOOR, doorX, HOP, House, Row, Stair } from "./betang-roll-parts";

const HOPS_HOP = { stroke: INK.secondary, strokeWidth: "1", strokeDasharray: "2 1.5" } as const;

const renderIndex = (index: number) => {
  const first = doorX(HOP[index]);
  const second = doorX(HOP[index + 1]);
  const arcHeight = 4 + Math.abs(second - first) * 0.12;
  const hopPath = `M${first} ${FLOOR - 24} Q${(first + second) / 2} ${FLOOR - 24 - arcHeight} ${second} ${FLOOR - 24}`;
  return <path key={index} d={hopPath} {...HOPS_HOP} />;
};

/** Tingang's hops over the staircase, in the order 0, 1, −1, 2, −2, 3, −3. */
function Hops() {
  const hopArcs = map(range(0, HOP.length - 1), renderIndex);
  return <>{hopArcs}</>;
}

const ROPES = {
  freshKnot: { cy: 30, r: 2.4, fill: INK.soft, stroke: NO_OUTLINE },
  repeatedKnot: { cy: 32, r: 2.6, stroke: INK.primary, strokeWidth: "1" },
  rawNumber: { y: 41, textAnchor: "middle", fontSize: "5.5", stroke: NO_OUTLINE },
  cleanKnot: { cy: 60, r: 2.4, fill: INK.secondary, stroke: NO_OUTLINE },
  cleanNumber: {
    y: 71,
    textAnchor: "middle",
    fontSize: "5.5",
    fill: INK.secondary,
    stroke: NO_OUTLINE,
    fontWeight: "bold",
  },
  posts: { d: "M12 76 V12 M108 76 V12 M8 12 H112", stroke: INK.soft, strokeWidth: "2" },
  ropes: { d: "M12 30 H108 M12 60 H108", stroke: INK.soft, strokeWidth: "0.8" },
} as const;

const renderKnotNumber = (knotNumber: number, index: number) => {
  const cleanFamilyKey = `c${index}`;
  const cleanKnotCenterX = 22 + index * 11.5;
  const cleanNumberX = 22 + index * 11.5;
  return (
    <g key={cleanFamilyKey}>
      <circle cx={cleanKnotCenterX} {...ROPES.cleanKnot} />
      <text x={cleanNumberX} {...ROPES.cleanNumber}>
        {knotNumber}
      </text>
    </g>
  );
};

/** Tambi Ruhui's two ropes: the hurried one with repeated knots worked loose, the clean one with one knot per family. */
function Ropes() {
  const raw = [9, 4, 9, 1, 4, 25, 16, 9];
  const fresh = [true, true, false, true, false, true, true, false];
  const clean = [9, 4, 1, 25, 16];
  const renderRawMark = (knotNumber: number, index: number) => {
    const freshKnotCenterX = 22 + index * 11.5;
    const repeatedKnotCenterX = 22 + index * 11.5;
    const rawMark = fresh[index] ? (
      <circle cx={freshKnotCenterX} {...ROPES.freshKnot} />
    ) : (
      <circle cx={repeatedKnotCenterX} {...ROPES.repeatedKnot} />
    );
    const rawFill = fresh[index] ? INK.soft : INK.primary;
    const rawFamilyKey = `r${index}`;
    const rawNumberX = 22 + index * 11.5;
    return (
      <g key={rawFamilyKey}>
        {rawMark}
        <text x={rawNumberX} {...ROPES.rawNumber} fill={rawFill}>
          {knotNumber}
        </text>
      </g>
    );
  };
  const rawMarks = map(raw, renderRawMark);
  const cleanMarks = map(clean, renderKnotNumber);
  return (
    <>
      <path {...ROPES.posts} />
      <path {...ROPES.ropes} />
      {rawMarks}
      {cleanMarks}
    </>
  );
}

const BETANG_ROLL_STEPS = {
  walledHouse: { hasWalls: true },
  litRow: { isLit: true, hasTurns: true },
} as const;

const whenOne = () => <House />;
const whenTwo = () => (
  <>
    <House {...BETANG_ROLL_STEPS.walledHouse} />
    <Row />
  </>
);
const whenThree = () => (
  <>
    <House {...BETANG_ROLL_STEPS.walledHouse} />
    <Row />
    <Stair />
  </>
);
const whenFour = () => (
  <>
    <House {...BETANG_ROLL_STEPS.walledHouse} />
    <Row />
    <Stair />
    <Hops />
  </>
);
const whenFive = () => (
  <>
    <House {...BETANG_ROLL_STEPS.walledHouse} />
    <Row {...BETANG_ROLL_STEPS.litRow} />
    <Stair />
  </>
);
const otherwiseRopes = () => <Ropes />;

export function BetangRollDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, whenOne)
    .with(2, whenTwo)
    .with(3, whenThree)
    .with(4, whenFour)
    .with(5, whenFive)
    .otherwise(otherwiseRopes);
}
