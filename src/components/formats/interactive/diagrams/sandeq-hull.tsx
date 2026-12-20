import React from "react";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import { SQUARE_ROOT_LADDER_TEXT } from "@/components/assembly3d/sculpt-sandeq-example";
import type { DiagramStepProps } from "./diagram-step";
import { INK, NO_OUTLINE } from "./inks";
import { MAST_X, rungY, flagX, Text, Trestles, Hull, Outriggers, Mast } from "./sandeq-hull-parts";

const FLAGS_STAFF = { stroke: INK.soft, strokeWidth: "0.5" } as const;

const renderFlag = (_: unknown, index: number) => {
  const x = flagX(index);
  const top = [74, 71.5, 69][index % 3];
  const flagFill = index === 12 ? INK.primary : INK.secondary;
  const staffPath = `M${x} 82 V${top}`;
  const clothPath = `M${x} ${top} L${x + 4.5} ${top + 1.5} L${x} ${top + 3} Z`;
  return (
    <g key={index}>
      <path d={staffPath} {...FLAGS_STAFF} />
      <path d={clothPath} fill={flagFill} stroke={NO_OUTLINE} />
    </g>
  );
};

/** Step 5 · the thirteen flags of the checklist in a row in front of the boat: ℚ passes all but completeness. */
function Flags() {
  const flags = map(Array.from({ length: 13 }), renderFlag);
  return <>{flags}</>;
}

const LADDER = {
  rung: { stroke: INK.gold, strokeWidth: "0.7" },
  member: { x: MAST_X + 4, size: 3.2 },
  ropes: {
    d: `M${MAST_X - 2.4} 43 L${MAST_X - 1} ${rungY(5) - 1} M${MAST_X + 2.4} 43 L${MAST_X + 1} ${rungY(5) - 1}`,
    stroke: INK.gold,
    strokeWidth: "0.4",
  },
  topRing: {
    cx: MAST_X,
    cy: 3.2,
    r: 1.6,
    fill: "none",
    stroke: INK.gold,
    strokeWidth: "0.6",
    strokeDasharray: "1 0.8",
  },
  topLabel: { x: MAST_X + 4, y: 4.4, content: "√2", color: INK.gold, size: 3.4 },
} as const;

const renderRung = (text: string, index: number) => {
  const rungPath = `M${MAST_X - 2.2} ${rungY(index)} H${MAST_X + 2.2}`;
  const memberY = rungY(index) + 1.2;
  return (
    <g key={index}>
      <path d={rungPath} {...LADDER.rung} />
      <Text {...LADDER.member} y={memberY} content={text} />
    </g>
  );
};

/** Step 6 · the rope ladder towards √2: a rung for each member 1, 4/3, 7/5, …, and the top (√2) never reached. */
function Ladder() {
  const rungs = map(SQUARE_ROOT_LADDER_TEXT, renderRung);
  return (
    <>
      <path {...LADDER.ropes} />
      {rungs}
      <circle {...LADDER.topRing} />
      <Text {...LADDER.topLabel} />
    </>
  );
}

const whenOne = () => <Trestles />;
const whenTwo = () => (
  <>
    <Trestles />
    <Hull />
  </>
);
const whenThree = () => (
  <>
    <Trestles />
    <Hull />
    <Outriggers />
  </>
);
const whenFour = () => (
  <>
    <Trestles />
    <Hull />
    <Outriggers />
    <Mast />
  </>
);
const whenFive = () => (
  <>
    <Trestles />
    <Hull />
    <Outriggers />
    <Mast />
    <Flags />
  </>
);
const otherwiseRopeLadder = () => (
  <>
    <Trestles />
    <Hull />
    <Outriggers />
    <Mast />
    <Flags />
    <Ladder />
  </>
);

export function SandeqHullDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, whenOne)
    .with(2, whenTwo)
    .with(3, whenThree)
    .with(4, whenFour)
    .with(5, whenFive)
    .otherwise(otherwiseRopeLadder);
}
