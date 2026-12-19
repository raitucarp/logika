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

function BranchTerrace() {
  const pts = [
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
  const branchLines = map(links, ([a, b]) => {
    const branchKey = `${a}-${b}`;
    const branch = { x1: pts[a][0], y1: pts[a][1] - 10, x2: pts[b][0], y2: pts[b][1] + 2 };
    return <line key={branchKey} {...branch} {...BRANCH_TERRACE.branch} />;
  });
  const stupas = map(pts, ([x, y]) => {
    const stupaKey = `${x}-${y}`;
    return <Stupa key={stupaKey} x={x} y={y} />;
  });
  return (
    <>
      {branchLines}
      <path {...BRANCH_TERRACE.cross} />
      {stupas}
    </>
  );
}

const SINGLE_STAIR = {
  stairs: { d: "M8 80 H34 V66 H58 V52 H82 V38 H112 V80 Z", stroke: INK.soft, strokeWidth: "1.8", fill: washOf(INK.soft, 10) },
  steps: { d: "M26 50 L42 38 M50 36 L66 24 M74 22 L90 10", stroke: INK.secondary, strokeWidth: "1.8" },
  firstHead: { d: "M38 37 L42 38 L41 42", color: INK.secondary },
  secondHead: { d: "M62 23 L66 24 L65 28", color: INK.secondary },
  thirdHead: { d: "M86 9 L90 10 L89 14", color: INK.secondary },
} as const;

function SingleStair() {
  const spots = [
    [22, 74],
    [46, 60],
    [70, 46],
    [94, 32],
  ];
  const stupas = map(spots, ([x, y]) => {
    const stupaY = y - 6;
    return <Stupa key={x} x={x} y={stupaY} tone={INK.secondary} />;
  });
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
  sideStupa: { y: 72, s: 0.8 },
  halo: { cx: 60, ry: 2.6, stroke: INK.gold, strokeWidth: "1.6" },
  base: { d: "M16 78 H104 M24 78 V72 H96 V78", stroke: INK.soft, strokeWidth: "1.8", fill: washOf(INK.soft, 10) },
  summit: { x: 60, y: 72, s: 2.2, tone: INK.secondary },
  upward: { d: "M78 26 V8 M74 12 L78 7 L82 12", stroke: INK.gold, strokeWidth: "1.6" },
} as const;

function SummitStupa() {
  const stupas = map([30, 44, 76, 90], (x) => <Stupa key={x} x={x} {...SUMMIT_STUPA.sideStupa} />);
  const haloRings = map([0, 1, 2], (i) => {
    const ringDash = i === 2 ? "2 2" : undefined;
    const halo = { cy: 22 - i * 7, rx: 9 - i * 2 };
    return <ellipse key={i} {...SUMMIT_STUPA.halo} {...halo} strokeDasharray={ringDash} />;
  });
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

export function SteppedTerraceDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <RingedStones />)
    .with(2, () => <ChainStairs />)
    .with(3, () => <OneWayGate />)
    .with(4, () => <BranchTerrace />)
    .with(5, () => <SingleStair />)
    .otherwise(() => <SummitStupa />);
}
