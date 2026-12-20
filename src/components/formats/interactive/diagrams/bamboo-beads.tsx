import React from "react";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { INK, NO_OUTLINE } from "./inks";

/** Where the beads sit on the string; the first one is marked. */
const BEADS_X = [24, 46, 68, 90];

const COUNTED_BEADS = {
  bead: { cy: "46", rx: "8", ry: "6", stroke: NO_OUTLINE },
  beadNumber: {
    y: "68",
    textAnchor: "middle",
    fill: INK.soft,
    fontSize: "9.5",
    fontWeight: "bold",
    stroke: NO_OUTLINE,
  },
  string: { x1: "14", y1: "54", x2: "106", y2: "54", stroke: INK.border, strokeWidth: "1.4" },
  onward: { d: "M98 46 H108 M104 42 L109 46 L104 50", stroke: INK.primary, strokeWidth: "1.6" },
} as const;

const renderBead = (beadX: number, beadIndex: number) => {
  const beadFill = beadIndex === 0 ? INK.gold : INK.secondary;
  return (
    <g key={beadX}>
      <ellipse cx={beadX} {...COUNTED_BEADS.bead} fill={beadFill} />
      <text x={beadX} {...COUNTED_BEADS.beadNumber}>
        {beadIndex}
      </text>
    </g>
  );
};

/** A string of beads numbered from 0 that goes on without end. */
function CountedBeads() {
  const beads = map(BEADS_X, renderBead);
  return (
    <>
      <line {...COUNTED_BEADS.string} />
      {beads}
      <path {...COUNTED_BEADS.onward} />
    </>
  );
}

const STACKED_ROWS = {
  rows: { d: "M14 58 H106 M26 42 H94 M38 26 H82", stroke: INK.secondary, strokeWidth: "2.2", strokeLinecap: "round" },
  leftBead: { cx: "34", cy: "42", r: "4", fill: INK.primary, stroke: NO_OUTLINE },
  topBead: { cx: "60", cy: "26", r: "4", fill: INK.gold, stroke: NO_OUTLINE },
  rightBead: { cx: "86", cy: "42", r: "4", fill: INK.primary, stroke: NO_OUTLINE },
  inclusion: {
    x: "60",
    y: "72",
    textAnchor: "middle",
    fill: INK.soft,
    fontSize: "9.5",
    fontWeight: "bold",
    stroke: NO_OUTLINE,
  },
} as const;

/** The integers strictly inside the rationals. */
const StackedRows = () => (
  <>
    <path {...STACKED_ROWS.rows} />
    <circle {...STACKED_ROWS.leftBead} />
    <circle {...STACKED_ROWS.topBead} />
    <circle {...STACKED_ROWS.rightBead} />
    <text {...STACKED_ROWS.inclusion}>ℤ ⊊ ℚ</text>
  </>
);

const NESTED_FRAMES = {
  outerFrame: { x: "14", y: "14", width: "92", height: "56", rx: "14", stroke: INK.secondary, strokeWidth: "1.8" },
  middleFrame: { x: "24", y: "22", width: "72", height: "40", rx: "10", stroke: INK.gold, strokeWidth: "1.6" },
  innerFrame: { x: "36", y: "30", width: "48", height: "24", rx: "7", stroke: INK.primary, strokeWidth: "1.6" },
  axis: { x1: "20", y1: "42", x2: "100", y2: "42", stroke: INK.strong, strokeWidth: "2" },
} as const;

/** Each frame inside the next, with one line running through them all. */
const NestedFrames = () => (
  <>
    <rect {...NESTED_FRAMES.outerFrame} />
    <rect {...NESTED_FRAMES.middleFrame} />
    <rect {...NESTED_FRAMES.innerFrame} />
    <line {...NESTED_FRAMES.axis} />
  </>
);

const BEAD_WORD = {
  strand: { d: "M16 46 Q38 18 60 40 T104 34", stroke: INK.gold, strokeWidth: "2.2" },
  firstBead: { cx: "30", cy: "34", r: "5.5", fill: INK.primary, stroke: NO_OUTLINE },
  secondBead: { cx: "48", cy: "31", r: "5.5", fill: INK.surface, stroke: INK.strong, strokeWidth: "1.5" },
  thirdBead: { cx: "68", cy: "42", r: "5.5", fill: INK.primary, stroke: NO_OUTLINE },
  fourthBead: { cx: "88", cy: "38", r: "5.5", fill: INK.surface, stroke: INK.strong, strokeWidth: "1.5" },
  emptyLoop: { cx: "94", cy: "62", rx: "12", ry: "6", stroke: INK.muted, strokeWidth: "1.4", strokeDasharray: "3 2" },
  emptyName: { x: "74", y: "65", fill: INK.muted, fontSize: "9.5", fontWeight: "bold", stroke: NO_OUTLINE },
} as const;

/** Beads strung as a word, beside the empty string Λ. */
const BeadWord = () => (
  <>
    <path {...BEAD_WORD.strand} />
    <circle {...BEAD_WORD.firstBead} />
    <circle {...BEAD_WORD.secondBead} />
    <circle {...BEAD_WORD.thirdBead} />
    <circle {...BEAD_WORD.fourthBead} />
    <ellipse {...BEAD_WORD.emptyLoop} />
    <text {...BEAD_WORD.emptyName}>Λ</text>
  </>
);

const whenOne = () => <CountedBeads />;
const whenTwo = () => <StackedRows />;
const whenThree = () => <NestedFrames />;
const otherwiseEmptyWord = () => <BeadWord />;

export const BambooBeadsDiagram = ({ stepNumber }: DiagramStepProps) =>
  match(stepNumber).with(1, whenOne).with(2, whenTwo).with(3, whenThree).otherwise(otherwiseEmptyWord);
