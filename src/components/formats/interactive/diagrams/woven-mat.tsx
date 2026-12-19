import React from "react";
import { includes, map } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { INK, washOf } from "./inks";
import { type CellFill, diagonalFill, Mat, Heads, plain, ThreadBeams, PlainMat } from "./woven-mat-parts";

const GOLD_DIAGONAL = {
  heads: { x: 40, y: 14, c: 16 },
  mat: { x: 40, y: 14, c: 16, fill: diagonalFill },
} as const;

/** Step 3 · the gold diagonal: the identity relation ⟨x, x⟩. */
function GoldDiagonal() {
  return (
    <>
      <Heads {...GOLD_DIAGONAL.heads} />
      <Mat {...GOLD_DIAGONAL.mat} />
    </>
  );
}

const triangleFill: CellFill = (i, j) =>
  match(Math.sign(i - j))
    .with(-1, () => washOf(INK.primary, 70))
    .with(1, () => washOf(INK.secondary, 70))
    .otherwise(() => washOf(INK.gold, 30));

const TRIANGLES = {
  heads: { x: 40, y: 14, c: 16 },
  mat: { x: 40, y: 14, c: 16, fill: triangleFill },
  diagonal: { d: "M40 14 L104 78", stroke: INK.gold, strokeWidth: "1.4", strokeDasharray: "3 2" },
} as const;

/** Step 4 · coral above the diagonal (less than), teal below (greater than). */
function Triangles() {
  return (
    <>
      <Heads {...TRIANGLES.heads} />
      <Mat {...TRIANGLES.mat} />
      <path {...TRIANGLES.diagonal} />
    </>
  );
}

const DYE_POTS = {
  mat: { y: 12, c: 7.5 },
  potRim: { cy: "52", rx: "11", ry: "3", stroke: INK.gold, strokeWidth: "1.2" },
} as const;

/** Step 5 · three dye pots: an undyed mat (∅), a fully dyed mat (A²), and a free motif. */
function DyePots() {
  const motif = ["0-2", "1-0", "1-3", "2-2", "3-1"];
  const mats: CellFill[] = [
    plain,
    () => washOf(INK.primary, 70),
    (i, j) => (includes(motif, `${i}-${j}`) ? washOf(INK.secondary, 75) : washOf(INK.gold, 10)),
  ];
  const dyePots = map(mats, (fill, k) => {
    const potFill = washOf(k === 2 ? INK.secondary : INK.primary, k === 0 ? 6 : 30);
    const potStroke = k === 2 ? INK.secondary : INK.primary;
    const matX = 8 + k * 38;
    const potPath = `M${12 + k * 38} 52 Q${23 + k * 38} 76 ${34 + k * 38} 52 Z`;
    const potRimCx = 23 + k * 38;
    return (
      <React.Fragment key={k}>
        <Mat x={matX} {...DYE_POTS.mat} fill={fill} />
        <path d={potPath} fill={potFill} stroke={potStroke} />
        <ellipse cx={potRimCx} {...DYE_POTS.potRim} />
      </React.Fragment>
    );
  });
  return <>{dyePots}</>;
}

export function WovenMatDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <ThreadBeams />)
    .with(2, () => <PlainMat />)
    .with(3, () => <GoldDiagonal />)
    .with(4, () => <Triangles />)
    .otherwise(() => <DyePots />);
}
