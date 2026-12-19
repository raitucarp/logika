import React from "react";
import { map, times } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { INK, NO_OUTLINE, washOf } from "./inks";
import { Knot, Twig, Ground, RootKnot, AncestorTrunk } from "./banyan-lineage-parts";

const THREE_SUCCESSORS = {
  knot: { y: 16, r: 4.5, tone: INK.gold },
  trunk: { d: "M60 80 V52", w: 3.4 },
  parent: { x: 60, y: 50, r: 6, tone: INK.secondary },
  cross: { d: "M40 34 L48 42 M48 34 L40 42", stroke: INK.primary, strokeWidth: "1.4", opacity: 0.7 },
  nothing: { cx: 44, cy: 38, r: 2, stroke: INK.primary, strokeDasharray: "1.5 1.5" },
} as const;

function ThreeSuccessors() {
  const successors = map([28, 60, 92], (x) => {
    const twigPath = `M60 44 Q${(60 + x) / 2} 30 ${x} 20`;
    return (
      <g key={x}>
        <Twig d={twigPath} tone={INK.gold} />
        <Knot x={x} {...THREE_SUCCESSORS.knot} />
      </g>
    );
  });
  return (
    <>
      <Twig {...THREE_SUCCESSORS.trunk} />
      <Knot {...THREE_SUCCESSORS.parent} />
      {successors}
      <path {...THREE_SUCCESSORS.cross} />
      <circle {...THREE_SUCCESSORS.nothing} />
    </>
  );
}

const ONE_PARENT = {
  leftTwig: { d: "M20 70 Q40 30 60 26", w: 3 },
  rightTwig: { d: "M100 70 Q90 40 74 34", w: 3 },
  leftKnot: { x: 20, y: 72, r: 4 },
  rightKnot: { x: 100, y: 72, r: 4 },
  successorTwig: { d: "M60 26 V56", tone: INK.secondary, w: 2.2 },
  successor: { x: 60, y: 60, r: 5.5, tone: INK.secondary },
  secondLink: { d: "M74 34 Q70 50 64 58", tone: INK.gold, w: 1.4, dash: "3 2.5" },
  cross: { d: "M64 40 L76 52 M76 40 L64 52", stroke: INK.primary, strokeWidth: "2.2" },
} as const;

function OneParent() {
  return (
    <>
      <Twig {...ONE_PARENT.leftTwig} />
      <Twig {...ONE_PARENT.rightTwig} />
      <Knot {...ONE_PARENT.leftKnot} />
      <Knot {...ONE_PARENT.rightKnot} />
      <Twig {...ONE_PARENT.successorTwig} />
      <Knot {...ONE_PARENT.successor} />
      <Twig {...ONE_PARENT.secondLink} />
      <path {...ONE_PARENT.cross} />
    </>
  );
}

const BRANCH_RIBBON = {
  tip: { width: 7, height: 8, rx: 2, stroke: INK.gold, strokeWidth: "1.3" },
  tree: { d: "M60 78 V54 M60 54 Q40 40 30 26 M60 54 Q62 36 74 22 M30 26 L22 18 M30 26 L48 14 M74 22 L100 22", w: 2 },
  chosen: { d: "M60 78 V54 Q62 36 74 22 L100 22", tone: INK.gold, w: 3.4 },
} as const;

function BranchRibbon() {
  const tips = [
    [22, 14],
    [48, 10],
    [74, 12],
    [100, 18],
  ];
  const ribbonTips = map(tips, ([x, y], i) => {
    const tipFill = washOf(INK.gold, i === 3 ? 60 : 22);
    const tip = { x: x - 3.5, y: y - 6 };
    return (
      <g key={x}>
        <rect {...tip} {...BRANCH_RIBBON.tip} fill={tipFill} />
      </g>
    );
  });
  return (
    <>
      <Ground />
      <Twig {...BRANCH_RIBBON.tree} />
      <Twig {...BRANCH_RIBBON.chosen} />
      {ribbonTips}
    </>
  );
}

const ENDLESS_BINARY = {
  fork: { w: 1.4 },
  sprig: { tone: INK.gold, w: 2.6 },
  knot: { x: 60, tone: INK.gold },
  soil: { d: "M8 80 H112", stroke: INK.soft, strokeWidth: "1.6" },
  upward: { d: "M60 8 V2 M56 6 L60 1 L64 6", stroke: INK.gold, strokeWidth: "1.4" },
  infinity: { x: 86, y: 14, fontSize: "11", fill: INK.gold, stroke: NO_OUTLINE },
} as const;

function EndlessBinary() {
  const forks = times(4, (k) => ({ y: 74 - k * 17, half: 34 / 2 ** k }));
  const forkTwigs = map(forks, (f, k) => {
    const sprigPath = `M60 ${f.y} L${60 + (k % 2 ? -1 : 1) * f.half * 0.15} ${f.y - 17}`;
    const forkPath = `M60 ${f.y} L${60 - f.half} ${f.y - 14} M60 ${f.y} L${60 + f.half} ${f.y - 14}`;
    const knotRadius = 3.2 - k * 0.4;
    return (
      <g key={k}>
        <Twig d={forkPath} {...ENDLESS_BINARY.fork} />
        <Twig d={sprigPath} {...ENDLESS_BINARY.sprig} />
        <Knot {...ENDLESS_BINARY.knot} y={f.y} r={knotRadius} />
      </g>
    );
  });
  return (
    <>
      <path {...ENDLESS_BINARY.soil} />
      {forkTwigs}
      <path {...ENDLESS_BINARY.upward} />
      <text {...ENDLESS_BINARY.infinity}>∞</text>
    </>
  );
}

export function BanyanLineageDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <RootKnot />)
    .with(2, () => <AncestorTrunk />)
    .with(3, () => <ThreeSuccessors />)
    .with(4, () => <OneParent />)
    .with(5, () => <BranchRibbon />)
    .otherwise(() => <EndlessBinary />);
}
