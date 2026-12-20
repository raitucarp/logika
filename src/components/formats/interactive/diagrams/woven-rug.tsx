import React from "react";
import { includes, map } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { INK, washOf } from "./inks";
import { type CellFill, diagonalFill, Material, Heads, plain, ThreadBeams, PlainMaterial } from "./woven-rug-parts";

const GOLD_DIAGONAL = {
  heads: { x: 40, y: 14, cellSize: 16 },
  material: { x: 40, y: 14, cellSize: 16, fill: diagonalFill },
} as const;

/** Step 3 · the gold diagonal: the identity relation ⟨x, x⟩. */
function GoldDiagonal() {
  return (
    <>
      <Heads {...GOLD_DIAGONAL.heads} />
      <Material {...GOLD_DIAGONAL.material} />
    </>
  );
}

const whenAboveDiagonal = () => washOf(INK.primary, 70);
const whenBelowDiagonal = () => washOf(INK.secondary, 70);
const otherwiseDiagonal = () => washOf(INK.gold, 30);

const triangleFill: CellFill = (index, innerIndex) =>
  match(Math.sign(index - innerIndex))
    .with(-1, whenAboveDiagonal)
    .with(1, whenBelowDiagonal)
    .otherwise(otherwiseDiagonal);

const TRIANGLES = {
  heads: { x: 40, y: 14, cellSize: 16 },
  material: { x: 40, y: 14, cellSize: 16, fill: triangleFill },
  diagonal: { d: "M40 14 L104 78", stroke: INK.gold, strokeWidth: "1.4", strokeDasharray: "3 2" },
} as const;

/** Step 4 · coral above the diagonal (less than), teal below (greater than). */
function Triangles() {
  return (
    <>
      <Heads {...TRIANGLES.heads} />
      <Material {...TRIANGLES.material} />
      <path {...TRIANGLES.diagonal} />
    </>
  );
}

const DYE_POTS = {
  material: { y: 12, cellSize: 7.5 },
  potRim: { cy: "52", rx: "11", ry: "3", stroke: INK.gold, strokeWidth: "1.2" },
} as const;

/** Step 5 · three dye pots: an undyed mat (∅), a fully dyed mat (A²), and a free motif. */
function DyePots() {
  const motif = ["0-2", "1-0", "1-3", "2-2", "3-1"];
  const materials: CellFill[] = [
    plain,
    () => washOf(INK.primary, 70),
    (index, innerIndex) =>
      includes(motif, `${index}-${innerIndex}`) ? washOf(INK.secondary, 75) : washOf(INK.gold, 10),
  ];
  const renderDyePot = (fill: CellFill, index: number) => {
    const potFill = washOf(index === 2 ? INK.secondary : INK.primary, index === 0 ? 6 : 30);
    const potStroke = index === 2 ? INK.secondary : INK.primary;
    const materialX = 8 + index * 38;
    const potPath = `M${12 + index * 38} 52 Q${23 + index * 38} 76 ${34 + index * 38} 52 Z`;
    const potRimCenterX = 23 + index * 38;
    return (
      <React.Fragment key={index}>
        <Material x={materialX} {...DYE_POTS.material} fill={fill} />
        <path d={potPath} fill={potFill} stroke={potStroke} />
        <ellipse cx={potRimCenterX} {...DYE_POTS.potRim} />
      </React.Fragment>
    );
  };
  const dyePots = map(materials, renderDyePot);
  return <>{dyePots}</>;
}

const whenThreadBeams = () => <ThreadBeams />;
const whenTwo = () => <PlainMaterial />;
const whenThree = () => <GoldDiagonal />;
const whenFour = () => <Triangles />;
const otherwiseDyePots = () => <DyePots />;

export function WovenMaterialDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, whenThreadBeams)
    .with(2, whenTwo)
    .with(3, whenThree)
    .with(4, whenFour)
    .otherwise(otherwiseDyePots);
}
