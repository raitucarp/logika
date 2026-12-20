import React from "react";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { Peg, ROW, Rope, top } from "./relation-loom-parts";
import { INK, NO_OUTLINE } from "./inks";
import { PegBoard, Turntable, Fence, Basket } from "./relation-loom-scenes";
import type { Point } from "./relation-loom-parts";

const KNOT_RACK = {
  pole: { stroke: INK.soft, strokeWidth: "2.2" },
  knot: { r: 2.4, fill: INK.soft, stroke: NO_OUTLINE },
  firstRope: { from: [16, 34], to: [58, 52], color: INK.primary, bend: -6 },
  secondRope: { from: [62, 52], to: [102, 34], color: INK.strong, bend: -6 },
  middleKnot: { cx: 60, cy: 52, r: 3.6, fill: INK.gold, stroke: NO_OUTLINE },
  compositeRope: { from: [16, 30], to: [104, 30], color: INK.gold, bend: 18 },
} as const;

const renderPole = (x: number) => {
  const polePath = `M${x} 76 V24`;
  return <path key={x} d={polePath} {...KNOT_RACK.pole} />;
};
const createKnot = (x: number) => {
  const renderRackKnot = (y: number) => {
    const knotKey = `${x}-${y}`;
    return <circle key={knotKey} cx={x} cy={y} {...KNOT_RACK.knot} />;
  };
  return map([34, 52, 70], renderRackKnot);
};

function KnotRack() {
  const columns = [16, 60, 104];
  const poles = map(columns, renderPole);
  const knots = map(columns, createKnot);
  return (
    <>
      {poles}
      {knots}
      <Rope {...KNOT_RACK.firstRope} />
      <Rope {...KNOT_RACK.secondRope} />
      <circle {...KNOT_RACK.middleKnot} />
      <Rope {...KNOT_RACK.compositeRope} />
    </>
  );
}

const CLOSURE_BEAM = {
  rope: { color: INK.primary, bend: 6 },
  beam: { x: 14, y: 8, width: 92, height: 10, rx: 5, stroke: INK.soft, strokeWidth: "1.8" },
  firstBand: { x: 22, y: 8, width: 22, height: 10, fill: INK.primary, stroke: NO_OUTLINE, opacity: 0.8 },
  secondBand: { x: 50, y: 8, width: 18, height: 10, fill: INK.gold, stroke: NO_OUTLINE, opacity: 0.8 },
  thirdBand: { x: 74, y: 8, width: 12, height: 10, fill: INK.gold, stroke: NO_OUTLINE, opacity: 0.8 },
  board: { d: "M8 74 H112", stroke: INK.soft, strokeWidth: "2" },
  firstLeap: { from: top([ROW[0][0], 72]), to: top([ROW[2][0], 72]), color: INK.gold, bend: 16 },
  secondLeap: { from: top([ROW[1][0], 72]), to: top([ROW[3][0], 72]), color: INK.gold, bend: 16 },
  longLeap: { from: top([ROW[0][0], 72]), to: top([ROW[3][0], 72]), color: INK.gold, bend: 26 },
} as const;

const renderPeg = (point: Point) => {
  const pegAt = [point[0], 72] as const;
  return <Peg key={point[0]} at={pegAt} />;
};
const renderRope = (pegIndex: number) => {
  const rope = { from: top([ROW[pegIndex][0], 72]), to: top([ROW[pegIndex + 1][0], 72]) };
  return <Rope key={pegIndex} {...rope} {...CLOSURE_BEAM.rope} />;
};

function ClosureBeam() {
  const pegs = map(ROW, renderPeg);
  const ropes = map([0, 1, 2], renderRope);
  return (
    <>
      <rect {...CLOSURE_BEAM.beam} />
      <rect {...CLOSURE_BEAM.firstBand} />
      <rect {...CLOSURE_BEAM.secondBand} />
      <rect {...CLOSURE_BEAM.thirdBand} />
      <path {...CLOSURE_BEAM.board} />
      {pegs}
      {ropes}
      <Rope {...CLOSURE_BEAM.firstLeap} />
      <Rope {...CLOSURE_BEAM.secondLeap} />
      <Rope {...CLOSURE_BEAM.longLeap} />
    </>
  );
}

const whenOne = () => <PegBoard />;
const whenTwo = () => <Turntable />;
const whenThree = () => <Fence />;
const whenFour = () => <Basket />;
const whenFive = () => <KnotRack />;
const otherwiseClosureBeam = () => <ClosureBeam />;

export function RelationLoomDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, whenOne)
    .with(2, whenTwo)
    .with(3, whenThree)
    .with(4, whenFour)
    .with(5, whenFive)
    .otherwise(otherwiseClosureBeam);
}
