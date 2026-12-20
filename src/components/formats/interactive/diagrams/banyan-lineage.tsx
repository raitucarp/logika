import { map, times } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { INK, NO_OUTLINE } from "./inks";
import { Knot, Twig, RootKnot, AncestorTrunk } from "./banyan-lineage-parts";
import { BranchRibbon } from "./banyan-lineage-pieces";

interface Fork {
  y: number;
  half: number;
}

const THREE_SUCCESSORS = {
  knot: { y: 16, radius: 4.5, tone: INK.gold },
  trunk: { path: "M60 80 V52", width: 3.4 },
  parent: { x: 60, y: 50, radius: 6, tone: INK.secondary },
  cross: { d: "M40 34 L48 42 M48 34 L40 42", stroke: INK.primary, strokeWidth: "1.4", opacity: 0.7 },
  nothing: { cx: 44, cy: 38, r: 2, stroke: INK.primary, strokeDasharray: "1.5 1.5" },
} as const;

const renderSuccessor = (x: number) => {
  const twigPath = `M60 44 Q${(60 + x) / 2} 30 ${x} 20`;
  return (
    <g key={x}>
      <Twig path={twigPath} tone={INK.gold} />
      <Knot x={x} {...THREE_SUCCESSORS.knot} />
    </g>
  );
};

function ThreeSuccessors() {
  const successors = map([28, 60, 92], renderSuccessor);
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
  leftTwig: { path: "M20 70 Q40 30 60 26", width: 3 },
  rightTwig: { path: "M100 70 Q90 40 74 34", width: 3 },
  leftKnot: { x: 20, y: 72, radius: 4 },
  rightKnot: { x: 100, y: 72, radius: 4 },
  successorTwig: { path: "M60 26 V56", tone: INK.secondary, width: 2.2 },
  successor: { x: 60, y: 60, radius: 5.5, tone: INK.secondary },
  secondLink: { path: "M74 34 Q70 50 64 58", tone: INK.gold, width: 1.4, dash: "3 2.5" },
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

const ENDLESS_BINARY = {
  fork: { width: 1.4 },
  sprig: { tone: INK.gold, width: 2.6 },
  knot: { x: 60, tone: INK.gold },
  soil: { d: "M8 80 H112", stroke: INK.soft, strokeWidth: "1.6" },
  upward: { d: "M60 8 V2 M56 6 L60 1 L64 6", stroke: INK.gold, strokeWidth: "1.4" },
  infinity: { x: 86, y: 14, fontSize: "11", fill: INK.gold, stroke: NO_OUTLINE },
} as const;

const createFork = (index: number) => ({ y: 74 - index * 17, half: 34 / 2 ** index });
const renderForkTwig = (fork: Fork, index: number) => {
  const sprigPath = `M60 ${fork.y} L${60 + (index % 2 ? -1 : 1) * fork.half * 0.15} ${fork.y - 17}`;
  const forkPath = `M60 ${fork.y} L${60 - fork.half} ${fork.y - 14} M60 ${fork.y} L${60 + fork.half} ${fork.y - 14}`;
  const knotRadius = 3.2 - index * 0.4;
  return (
    <g key={index}>
      <Twig path={forkPath} {...ENDLESS_BINARY.fork} />
      <Twig path={sprigPath} {...ENDLESS_BINARY.sprig} />
      <Knot {...ENDLESS_BINARY.knot} y={fork.y} radius={knotRadius} />
    </g>
  );
};

function EndlessBinary() {
  const forks = times(4, createFork);
  const forkTwigs = map(forks, renderForkTwig);
  return (
    <>
      <path {...ENDLESS_BINARY.soil} />
      {forkTwigs}
      <path {...ENDLESS_BINARY.upward} />
      <text {...ENDLESS_BINARY.infinity}>∞</text>
    </>
  );
}

const whenOne = () => <RootKnot />;
const whenTwo = () => <AncestorTrunk />;
const whenThree = () => <ThreeSuccessors />;
const whenFour = () => <OneParent />;
const whenFive = () => <BranchRibbon />;
const otherwiseEndlessBinary = () => <EndlessBinary />;

export function BanyanLineageDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, whenOne)
    .with(2, whenTwo)
    .with(3, whenThree)
    .with(4, whenFour)
    .with(5, whenFive)
    .otherwise(otherwiseEndlessBinary);
}
