import React from "react";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import { teaHex } from "@/components/formats/labs/rational-tea";
import type { DiagramStepProps } from "./diagram-step";
import {
  LIGHT,
  LIGHT_CLASS,
  STRONG,
  STRONG_CLASS,
  THIRD,
  TURNED,
  WHOLE,
  productOf,
  sumOf,
  writeClass,
} from "@/components/assembly3d/sculpt-kerinci-example";
import { INK } from "./inks";
import { Text, Glass, Bench, Board, Rack } from "./kerinci-blend-parts";

const POT = {
  kettle: { cx: 95, cy: 52, rx: 5, ry: 3.6, stroke: INK.soft, strokeWidth: "0.6" },
  spout: { d: "M100 51 L104 47", stroke: INK.soft, strokeWidth: "1" },
  sumLabel: { x: 99, y: 46.5, size: 3.2 },
  productGlass: { x: 106, y: 60, pair: productOf(STRONG, TURNED) },
} as const;

/** Step 5 · the kettle of the double tea [1, 2] + [1, 3] = [5, 6], the cup of the product [3, 2] × [2, 3] = [6, 6]. */
function Pot() {
  const sum = sumOf(LIGHT, THIRD);
  return (
    <>
      <ellipse {...POT.kettle} fill={teaHex(sum)} />
      <path {...POT.spout} />
      <Text {...POT.sumLabel} content={writeClass(sum)} />
      <Glass {...POT.productGlass} />
    </>
  );
}

const PLANK = {
  wholeGlass: { y: 62.6 },
  shelf: { d: "M68 63.2 H96", stroke: INK.soft, strokeWidth: "1.2" },
  classLabel: { x: 82, y: 73, content: "[i, 1]", color: INK.gold },
} as const;

const renderWholeGlass = (integer: number, index: number) => {
  const wholeRatio = { numerator: integer, denominator: 1 };
  const wholeGlassX = 74 + index * 8;
  return <Glass key={integer} x={wholeGlassX} {...PLANK.wholeGlass} pair={wholeRatio} />;
};

/** Step 6 · the plank of integers poured as [i, 1]. */
function Plank() {
  const wholeGlasses = map(WHOLE, renderWholeGlass);
  return (
    <>
      <path {...PLANK.shelf} />
      {wholeGlasses}
      <Text {...PLANK.classLabel} />
    </>
  );
}

const KERINCI_BLEND_STEPS = {
  strongRack: { x: 27, members: STRONG_CLASS },
  lightRack: { x: 57, members: LIGHT_CLASS },
} as const;

const whenOne = () => <Bench />;
const whenTwo = () => (
  <>
    <Board />
    <Bench />
  </>
);
const whenThree = () => (
  <>
    <Board />
    <Bench />
    <Rack {...KERINCI_BLEND_STEPS.strongRack} />
  </>
);
const whenFour = () => (
  <>
    <Board />
    <Bench />
    <Rack {...KERINCI_BLEND_STEPS.strongRack} />
    <Rack {...KERINCI_BLEND_STEPS.lightRack} />
  </>
);
const whenFive = () => (
  <>
    <Board />
    <Bench />
    <Rack {...KERINCI_BLEND_STEPS.strongRack} />
    <Rack {...KERINCI_BLEND_STEPS.lightRack} />
    <Pot />
  </>
);
const otherwiseIntegerPlank = () => (
  <>
    <Board />
    <Bench />
    <Rack {...KERINCI_BLEND_STEPS.strongRack} />
    <Rack {...KERINCI_BLEND_STEPS.lightRack} />
    <Pot />
    <Plank />
  </>
);

export function KerinciBlendDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, whenOne)
    .with(2, whenTwo)
    .with(3, whenThree)
    .with(4, whenFour)
    .with(5, whenFive)
    .otherwise(otherwiseIntegerPlank);
}
