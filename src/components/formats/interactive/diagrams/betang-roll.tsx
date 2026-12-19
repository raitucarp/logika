import React from "react";
import { map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { INK, NO_OUTLINE } from "./inks";
import { FLOOR, doorX, HOP, House, Row, Stair } from "./betang-roll-parts";

const HOPS_HOP = { stroke: INK.secondary, strokeWidth: "1", strokeDasharray: "2 1.5" } as const;

/** Tingang's hops over the staircase, in the order 0, 1, −1, 2, −2, 3, −3. */
function Hops() {
  const hopArcs = map(range(0, HOP.length - 1), (i) => {
    const a = doorX(HOP[i]);
    const b = doorX(HOP[i + 1]);
    const h = 4 + Math.abs(b - a) * 0.12;
    const hopPath = `M${a} ${FLOOR - 24} Q${(a + b) / 2} ${FLOOR - 24 - h} ${b} ${FLOOR - 24}`;
    return <path key={i} d={hopPath} {...HOPS_HOP} />;
  });
  return <>{hopArcs}</>;
}

const ROPES = {
  freshKnot: { cy: 30, r: 2.4, fill: INK.soft, stroke: NO_OUTLINE },
  repeatedKnot: { cy: 32, r: 2.6, stroke: INK.primary, strokeWidth: "1" },
  rawNumber: { y: 41, textAnchor: "middle", fontSize: "5.5", stroke: NO_OUTLINE },
  cleanKnot: { cy: 60, r: 2.4, fill: INK.secondary, stroke: NO_OUTLINE },
  cleanNumber: { y: 71, textAnchor: "middle", fontSize: "5.5", fill: INK.secondary, stroke: NO_OUTLINE, fontWeight: "bold" },
  posts: { d: "M12 76 V12 M108 76 V12 M8 12 H112", stroke: INK.soft, strokeWidth: "2" },
  ropes: { d: "M12 30 H108 M12 60 H108", stroke: INK.soft, strokeWidth: "0.8" },
} as const;

/** Tambi Ruhui's two ropes: the hurried one with repeated knots worked loose, the clean one with one knot per family. */
function Ropes() {
  const raw = [9, 4, 9, 1, 4, 25, 16, 9];
  const fresh = [true, true, false, true, false, true, true, false];
  const clean = [9, 4, 1, 25, 16];
  const rawMarks = map(raw, (v, i) => {
    const freshKnotCx = 22 + i * 11.5;
    const repeatedKnotCx = 22 + i * 11.5;
    const rawMark = fresh[i] ? <circle cx={freshKnotCx} {...ROPES.freshKnot} /> : <circle cx={repeatedKnotCx} {...ROPES.repeatedKnot} />;
    const rawFill = fresh[i] ? INK.soft : INK.primary;
    const rawFamilyKey = `r${i}`;
    const rawNumberX = 22 + i * 11.5;
    return (
      <g key={rawFamilyKey}>
        {rawMark}
        <text x={rawNumberX} {...ROPES.rawNumber} fill={rawFill}>
          {v}
        </text>
      </g>
    );
  });
  const cleanMarks = map(clean, (v, i) => {
    const cleanFamilyKey = `c${i}`;
    const cleanKnotCx = 22 + i * 11.5;
    const cleanNumberX = 22 + i * 11.5;
    return (
      <g key={cleanFamilyKey}>
        <circle cx={cleanKnotCx} {...ROPES.cleanKnot} />
        <text x={cleanNumberX} {...ROPES.cleanNumber}>
          {v}
        </text>
      </g>
    );
  });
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

export function BetangRollDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <House />)
    .with(2, () => (
      <>
        <House {...BETANG_ROLL_STEPS.walledHouse} />
        <Row />
      </>
    ))
    .with(3, () => (
      <>
        <House {...BETANG_ROLL_STEPS.walledHouse} />
        <Row />
        <Stair />
      </>
    ))
    .with(4, () => (
      <>
        <House {...BETANG_ROLL_STEPS.walledHouse} />
        <Row />
        <Stair />
        <Hops />
      </>
    ))
    .with(5, () => (
      <>
        <House {...BETANG_ROLL_STEPS.walledHouse} />
        <Row {...BETANG_ROLL_STEPS.litRow} />
        <Stair />
      </>
    ))
    .otherwise(() => <Ropes />);
}
