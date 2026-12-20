import React from "react";
import { map, range, round } from "lodash-es";
import { match } from "ts-pattern";
import { toNumber } from "@/components/formats/labs/cauchy-rational";
import type { DiagramStepProps } from "./diagram-step";
import { INK } from "./inks";
import { AMBER, TUNINGS, yOf, xOf, BELOW, ABOVE, LAST, Label, Tube, Strings, Ring } from "./sasando-strings-parts";

const ABOVE_SHAPES = {
  bridge: { width: 3, height: 2, fill: INK.secondary },
  gap: { width: 3, fill: INK.primary },
  floor: { d: "M64 72 H96", stroke: INK.soft, strokeWidth: "0.8" },
} as const;

const renderAboveMark = (tuningIndex: number) => {
  const bridge = { x: xOf(tuningIndex) + 0.4, y: yOf(ABOVE[tuningIndex]) - 1 };
  return <rect key={tuningIndex} {...bridge} {...ABOVE_SHAPES.bridge} />;
};
const renderGapBar = (tuningIndex: number) => {
  const gapHeight = Math.max(0.4, (ABOVE[tuningIndex] - BELOW[tuningIndex]) * 40);
  const gap = { x: 66 + tuningIndex * 5, y: round(72 - gapHeight, 2), height: round(gapHeight, 2) };
  return <rect key={tuningIndex} {...gap} {...ABOVE_SHAPES.gap} />;
};

/** Step 4 · Ita's bridges from above, and the rack of her lead 1/10ⁿ shrinking towards 0. */
function Above() {
  const aboveMarks = map(range(TUNINGS), renderAboveMark);
  const gapBars = map(range(TUNINGS), renderGapBar);
  return (
    <>
      {aboveMarks}
      <path {...ABOVE_SHAPES.floor} />
      {gapBars}
    </>
  );
}

const RESONATOR = {
  fan: { d: "M6 70 C2 30 12 6 34 6 C58 6 66 30 62 70", stroke: INK.gold, strokeWidth: "1.2", strokeDasharray: "3 1.5" },
  classLabel: { x: 34, y: 4, content: "[f] = [k] = [g]", color: INK.gold, size: 3.6 },
} as const;

/** Step 5 · the lontar fan round tube and strings: one class [f] = [k] = [g]. */
function Resonator() {
  return (
    <>
      <path {...RESONATOR.fan} />
      <Label {...RESONATOR.classLabel} />
    </>
  );
}

const HALVING = {
  tick: { stroke: INK.soft, strokeWidth: "0.4" },
  rail: { stroke: INK.soft, strokeWidth: "1.2" },
  root: { cy: yOf(Math.SQRT2), r: 1.2, fill: INK.gold },
  rootLabel: { y: yOf(Math.SQRT2) + 1.4, content: "√2", color: INK.gold, size: 3.6 },
  twoLabel: { y: yOf(2.05) - 2, content: "2", size: 3.4 },
  oneLabel: { y: yOf(0.95) + 5, content: "1", size: 3.4 },
} as const;

/** Step 6 · Ita's halving rail: teal from above, amber from below, √2 between them. */
function Halving() {
  const x = 108;
  const renderRulerTick = (index: number) => {
    const tickPath = `M${x - 1.5} ${yOf(1 + index / 10)} H${x}`;
    return <path key={index} d={tickPath} {...HALVING.tick} />;
  };
  const rulerTicks = map(range(0, 11), renderRulerTick);
  const railPath = `M${x} ${yOf(2.05)} V${yOf(0.95)}`;
  const fromAbovePath = `M${x + 1} ${yOf(toNumber(LAST.upper))} l4 -2 v4 Z`;
  const fromBelowPath = `M${x + 1} ${yOf(toNumber(LAST.lower))} l4 -2 v4 Z`;
  const rootLabelX = x - 6;
  return (
    <>
      <path d={railPath} {...HALVING.rail} />
      {rulerTicks}
      <path d={fromAbovePath} fill={INK.secondary} />
      <path d={fromBelowPath} fill={AMBER} />
      <circle cx={x} {...HALVING.root} />
      <Label x={rootLabelX} {...HALVING.rootLabel} />
      <Label x={x} {...HALVING.twoLabel} />
      <Label x={x} {...HALVING.oneLabel} />
    </>
  );
}

const whenOne = () => <Tube />;
const whenTwo = () => (
  <>
    <Tube />
    <Strings />
  </>
);
const whenThree = () => (
  <>
    <Tube />
    <Strings />
    <Ring />
  </>
);
const whenFour = () => (
  <>
    <Tube />
    <Strings />
    <Ring />
    <Above />
  </>
);
const whenFive = () => (
  <>
    <Tube />
    <Strings />
    <Ring />
    <Above />
    <Resonator />
  </>
);
const otherwiseHalvingRail = () => (
  <>
    <Tube />
    <Strings />
    <Ring />
    <Above />
    <Resonator />
    <Halving />
  </>
);

export function SasandoStringsDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, whenOne)
    .with(2, whenTwo)
    .with(3, whenThree)
    .with(4, whenFour)
    .with(5, whenFive)
    .otherwise(otherwiseHalvingRail);
}
