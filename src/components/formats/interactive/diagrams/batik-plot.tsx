import React from "react";
import { includes, map, range, uniq } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { INK, NO_OUTLINE } from "./inks";
import { DYES, VALUES, graph, PRACTICE, Sheet, Pemidangan, Waxed } from "./batik-plot-parts";

const LIGHT_TEST = {
  lightBar: { stroke: INK.secondary, strokeWidth: "3" },
  lamp: { cx: 60, cy: 36, r: 5, fill: INK.gold, stroke: NO_OUTLINE, opacity: 0.85 },
  rays: {
    d: "M60 36 L38 20 M60 36 L82 20 M60 36 L38 52 M60 36 L82 52",
    stroke: INK.gold,
    strokeWidth: "1",
    opacity: 0.6,
  },
} as const;

const renderIndex = (index: number) => {
  const lightBarPath = `M${38 + index * 12} 62 H${46 + index * 12}`;
  return <path key={index} d={lightBarPath} {...LIGHT_TEST.lightBar} />;
};

function LightTest() {
  const lightBars = map(range(4), renderIndex);
  return (
    <>
      <Pemidangan dots={graph} />
      <circle {...LIGHT_TEST.lamp} />
      <path {...LIGHT_TEST.rays} />
      {lightBars}
    </>
  );
}

const PRACTICE_RACK = {
  frame: { d: "M24 78 V12 M96 78 V12 M20 12 H100", stroke: INK.soft, strokeWidth: "2.2" },
  practiceSheet: { x: 36, y: 18, cell: 12, dots: PRACTICE, bad: [2, 3] },
} as const;

function PracticeRack() {
  return (
    <>
      <path {...PRACTICE_RACK.frame} />
      <Sheet {...PRACTICE_RACK.practiceSheet} />
    </>
  );
}

const CUT_STRIPS = {
  firstStrip: { x: 10, y: 22, cell: 12, columns: 1, dots: [[0, 0]] },
  middleStrip: {
    x: 40,
    y: 30,
    cell: 12,
    columns: 2,
    dots: [
      [0, 2],
      [1, 2],
    ],
  },
  lastStrip: { x: 78, y: 22, cell: 12, columns: 1, dots: [[0, 0]] },
  cuts: { d: "M26 16 V64 M70 16 V64", stroke: INK.soft, strokeWidth: "1", strokeDasharray: "2 2" },
  leftGrip: { cx: 100, cy: 70, r: 3.5, stroke: INK.soft, strokeWidth: "1.4" },
  rightGrip: { cx: 108, cy: 70, r: 3.5, stroke: INK.soft, strokeWidth: "1.4" },
  blades: { d: "M102 67 L114 52 M106 67 L96 52", stroke: INK.soft, strokeWidth: "1.6" },
} as const;

function CutStrips() {
  return (
    <>
      <Sheet {...CUT_STRIPS.firstStrip} />
      <Sheet {...CUT_STRIPS.middleStrip} />
      <Sheet {...CUT_STRIPS.lastStrip} />
      <path {...CUT_STRIPS.cuts} />
      <circle {...CUT_STRIPS.leftGrip} />
      <circle {...CUT_STRIPS.rightGrip} />
      <path {...CUT_STRIPS.blades} />
    </>
  );
}

const DYE_JARS = {
  hitLine: { stroke: INK.gold, strokeWidth: "1", opacity: 0.8 },
  openDye: { cy: 54, rx: 7, ry: 2.2, stroke: INK.gold, strokeWidth: "1.2" },
  closedLid: { stroke: INK.soft, strokeWidth: "2" },
  jar: { stroke: INK.soft, strokeWidth: "1.4" },
  cloth: { x: 8, y: 20, cell: 11, dots: graph },
} as const;

const renderHitLine = (row: number) => {
  const hitLinePath = `M${4} ${20 + 33 - row * 11 - 5.5} H${8 + 44}`;
  return <path key={row} d={hitLinePath} {...DYE_JARS.hitLine} />;
};

function DyeJars() {
  const hit = uniq(VALUES);
  const hitLines = map(hit, renderHitLine);
  const renderDyeJar = (dye: string, index: number) => {
    const centerX = 66 + index * 18;
    const isOpen = includes(hit, index);
    const closedLidPath = `M${centerX - 9} 52 H${centerX + 9} M${centerX} 52 V48`;
    const jarLid = isOpen ? (
      <ellipse cx={centerX} {...DYE_JARS.openDye} fill={dye} />
    ) : (
      <path d={closedLidPath} {...DYE_JARS.closedLid} />
    );
    const jarPath = `M${centerX - 7} 54 Q${centerX - 9} 74 ${centerX} 76 Q${centerX + 9} 74 ${centerX + 7} 54 Z`;
    return (
      <g key={dye}>
        <path d={jarPath} {...DYE_JARS.jar} />
        {jarLid}
      </g>
    );
  };
  const dyeJars = map(DYES, renderDyeJar);
  return (
    <>
      <Sheet {...DYE_JARS.cloth} />
      {hitLines}
      {dyeJars}
    </>
  );
}

const whenOne = () => <Pemidangan />;
const whenTwo = () => <Waxed />;
const whenThree = () => <LightTest />;
const whenFour = () => <PracticeRack />;
const whenFive = () => <CutStrips />;
const otherwiseDyeJars = () => <DyeJars />;

export function BatikPlotDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, whenOne)
    .with(2, whenTwo)
    .with(3, whenThree)
    .with(4, whenFour)
    .with(5, whenFive)
    .otherwise(otherwiseDyeJars);
}
