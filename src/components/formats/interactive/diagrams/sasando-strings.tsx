import React from "react";
import { map, range, round } from "lodash-es";
import { match } from "ts-pattern";
import { toNum } from "@/components/formats/labs/cau-rat";
import type { DiagramStepProps } from "./diagram-step";
import { INK } from "./inks";
import { AMBER, TUNINGS, yOf, xOf, BELOW, ABOVE, LAST, Label, Tube, Strings, Ring } from "./sasando-strings-parts";

const ABOVE_SHAPES = {
  bridge: { width: 3, height: 2, fill: INK.secondary },
  gap: { width: 3, fill: INK.primary },
  floor: { d: "M64 72 H96", stroke: INK.soft, strokeWidth: "0.8" },
} as const;

/** Step 4 · Ita's bridges from above, and the rack of her lead 1/10ⁿ shrinking towards 0. */
function Above() {
  const aboveMarks = map(range(TUNINGS), (n) => {
    const bridge = { x: xOf(n) + 0.4, y: yOf(ABOVE[n]) - 1 };
    return <rect key={n} {...bridge} {...ABOVE_SHAPES.bridge} />;
  });
  const gapBars = map(range(TUNINGS), (n) => {
    const h = Math.max(0.4, (ABOVE[n] - BELOW[n]) * 40);
    const gap = { x: 66 + n * 5, y: round(72 - h, 2), height: round(h, 2) };
    return <rect key={n} {...gap} {...ABOVE_SHAPES.gap} />;
  });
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
  classLabel: { x: 34, y: 4, v: "[f] = [k] = [g]", color: INK.gold, size: 3.6 },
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
  rootLabel: { y: yOf(Math.SQRT2) + 1.4, v: "√2", color: INK.gold, size: 3.6 },
  twoLabel: { y: yOf(2.05) - 2, v: "2", size: 3.4 },
  oneLabel: { y: yOf(0.95) + 5, v: "1", size: 3.4 },
} as const;

/** Step 6 · Ita's halving rail: teal from above, amber from below, √2 between them. */
function Halving() {
  const x = 108;
  const rulerTicks = map(range(0, 11), (i) => {
    const tickPath = `M${x - 1.5} ${yOf(1 + i / 10)} H${x}`;
    return <path key={i} d={tickPath} {...HALVING.tick} />;
  });
  const railPath = `M${x} ${yOf(2.05)} V${yOf(0.95)}`;
  const fromAbovePath = `M${x + 1} ${yOf(toNum(LAST.f))} l4 -2 v4 Z`;
  const fromBelowPath = `M${x + 1} ${yOf(toNum(LAST.g))} l4 -2 v4 Z`;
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

export function SasandoStringsDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <Tube />)
    .with(2, () => (
      <>
        <Tube />
        <Strings />
      </>
    ))
    .with(3, () => (
      <>
        <Tube />
        <Strings />
        <Ring />
      </>
    ))
    .with(4, () => (
      <>
        <Tube />
        <Strings />
        <Ring />
        <Above />
      </>
    ))
    .with(5, () => (
      <>
        <Tube />
        <Strings />
        <Ring />
        <Above />
        <Resonator />
      </>
    ))
    .otherwise(() => (
      <>
        <Tube />
        <Strings />
        <Ring />
        <Above />
        <Resonator />
        <Halving />
      </>
    ));
}
