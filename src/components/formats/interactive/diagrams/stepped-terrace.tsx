import React from "react";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { INK, washOf } from "./inks";
import { Stupa, Head, RingedStones, ChainStairs, OneWayGate } from "./stepped-terrace-parts";

const BRANCH_TERRACE = {
  branch: { stroke: INK.secondary, strokeWidth: "1.8" },
  cross: { d: "M54 40 L66 52 M66 40 L54 52", stroke: INK.primary, strokeWidth: "2" },
} as const;

const renderBranchStupa = ([x, y]: number[]) => {
  const stupaKey = `${x}-${y}`;
  return <Stupa key={stupaKey} x={x} y={y} />;
};

function BranchTerrace() {
  const points = [
    [60, 76],
    [30, 50],
    [90, 50],
    [60, 24],
  ];
  const links = [
    [0, 1],
    [0, 2],
    [1, 3],
    [2, 3],
  ];
  const renderBranchLine = ([first, second]: number[]) => {
    const branchKey = `${first}-${second}`;
    const branch = {
      x1: points[first][0],
      y1: points[first][1] - 10,
      x2: points[second][0],
      y2: points[second][1] + 2,
    };
    return <line key={branchKey} {...branch} {...BRANCH_TERRACE.branch} />;
  };
  const branchLines = map(links, renderBranchLine);
  const stupas = map(points, renderBranchStupa);
  return (
    <>
      {branchLines}
      <path {...BRANCH_TERRACE.cross} />
      {stupas}
    </>
  );
}

const SINGLE_STAIR = {
  stairs: {
    d: "M8 80 H34 V66 H58 V52 H82 V38 H112 V80 Z",
    stroke: INK.soft,
    strokeWidth: "1.8",
    fill: washOf(INK.soft, 10),
  },
  steps: { d: "M26 50 L42 38 M50 36 L66 24 M74 22 L90 10", stroke: INK.secondary, strokeWidth: "1.8" },
  firstHead: { path: "M38 37 L42 38 L41 42", color: INK.secondary },
  secondHead: { path: "M62 23 L66 24 L65 28", color: INK.secondary },
  thirdHead: { path: "M86 9 L90 10 L89 14", color: INK.secondary },
} as const;

const renderStairStupa = ([x, y]: number[]) => {
  const stupaY = y - 6;
  return <Stupa key={x} x={x} y={stupaY} tone={INK.secondary} />;
};

function SingleStair() {
  const spots = [
    [22, 74],
    [46, 60],
    [70, 46],
    [94, 32],
  ];
  const stupas = map(spots, renderStairStupa);
  return (
    <>
      <path {...SINGLE_STAIR.stairs} />
      {stupas}
      <path {...SINGLE_STAIR.steps} />
      <Head {...SINGLE_STAIR.firstHead} />
      <Head {...SINGLE_STAIR.secondHead} />
      <Head {...SINGLE_STAIR.thirdHead} />
    </>
  );
}

const SUMMIT_STUPA = {
  sideStupa: { y: 72, scale: 0.8 },
  halo: { cx: 60, ry: 2.6, stroke: INK.gold, strokeWidth: "1.6" },
  base: { d: "M16 78 H104 M24 78 V72 H96 V78", stroke: INK.soft, strokeWidth: "1.8", fill: washOf(INK.soft, 10) },
  summit: { x: 60, y: 72, scale: 2.2, tone: INK.secondary },
  upward: { d: "M78 26 V8 M74 12 L78 7 L82 12", stroke: INK.gold, strokeWidth: "1.6" },
} as const;

const renderSideStupa = (x: number) => <Stupa key={x} x={x} {...SUMMIT_STUPA.sideStupa} />;
const renderHaloRing = (ringIndex: number) => {
  const ringDash = ringIndex === 2 ? "2 2" : undefined;
  const halo = { cy: 22 - ringIndex * 7, rx: 9 - ringIndex * 2 };
  return <ellipse key={ringIndex} {...SUMMIT_STUPA.halo} {...halo} strokeDasharray={ringDash} />;
};

function SummitStupa() {
  const stupas = map([30, 44, 76, 90], renderSideStupa);
  const haloRings = map([0, 1, 2], renderHaloRing);
  return (
    <>
      <path {...SUMMIT_STUPA.base} />
      {stupas}
      <Stupa {...SUMMIT_STUPA.summit} />
      {haloRings}
      <path {...SUMMIT_STUPA.upward} />
    </>
  );
}

const whenOne = () => <RingedStones />;
const whenTwo = () => <ChainStairs />;
const whenThree = () => <OneWayGate />;
const whenFour = () => <BranchTerrace />;
const whenFive = () => <SingleStair />;
const otherwiseSummitStupa = () => <SummitStupa />;

export function SteppedTerraceDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, whenOne)
    .with(2, whenTwo)
    .with(3, whenThree)
    .with(4, whenFour)
    .with(5, whenFive)
    .otherwise(otherwiseSummitStupa);
}
