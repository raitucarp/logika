import React from "react";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import { fracText, frac } from "@/components/formats/labs/cut-frac";
import type { DiagramStepProps } from "./diagram-step";
import { INK, washOf } from "./inks";
import { X, Y, Label, Post, Flood, Ribbons } from "./limboto-gauge-parts";

const HOUSE = {
  stilt: { stroke: INK.soft, strokeWidth: "0.7" },
  walls: { x: 12, width: 24, height: 9, fill: washOf(INK.gold, 18), stroke: INK.soft, strokeWidth: "0.8" },
  roof: { stroke: INK.soft, strokeWidth: "0.9" },
  rope: { stroke: INK.primary, strokeWidth: "0.7", strokeDasharray: "1.6 1.2" },
} as const;

/** Step 4 · the stilt house whose floor stands at tanda 2, a rope from its floor to the post. */
function House() {
  const f = Y(2);
  const stilts = map([14, 24, 34], (x) => {
    const stiltPath = `M${x} ${f} V80`;
    return <path key={x} d={stiltPath} {...HOUSE.stilt} />;
  });
  const wallsY = f - 9;
  const roofPath = `M10 ${f - 9} L24 ${f - 16} L38 ${f - 9}`;
  const ropePath = `M36 ${f} H${X - 3}`;
  return (
    <>
      {stilts}
      <rect {...HOUSE.walls} y={wallsY} />
      <path d={roofPath} {...HOUSE.roof} />
      <path d={ropePath} {...HOUSE.rope} />
    </>
  );
}

const KERAMBA = {
  cage: { y: Y(0) + 1.4, width: 4, height: 6, fill: "none", stroke: INK.soft, strokeWidth: "0.35", strokeDasharray: "0.8 0.6" },
  raft: { x: 86, y: Y(0) - 1, width: 22, height: 2.4, fill: INK.gold, fillOpacity: "0.5", stroke: INK.soft, strokeWidth: "0.5" },
  halfPole: { stroke: INK.secondary, strokeWidth: "2" },
  thirdPole: { stroke: INK.gold, strokeWidth: "2" },
  halfLabel: { y: Y(1 / 2) + 1.4, v: fracText(frac(1, 2)), color: INK.secondary, anchor: "start" },
  sumLabel: { y: Y(5 / 6) + 1.4, v: fracText(frac(5, 6)), color: INK.gold, anchor: "start" },
} as const;

/** Step 5 · Arfan's keramba and its adding pole: 1/2 in teal, then 1/3 more in gold, ending at 5/6. */
function Keramba() {
  const px = 100;
  const cages = map([88, 97, 106], (x) => {
    const cageX = x - 2;
    return <rect key={x} x={cageX} {...KERAMBA.cage} />;
  });
  const halfPolePath = `M${px} ${Y(0)} V${Y(1 / 2)}`;
  const thirdPolePath = `M${px} ${Y(1 / 2)} V${Y(5 / 6)}`;
  const halfLabelX = px + 3;
  const sumLabelX = px + 3;
  return (
    <>
      <rect {...KERAMBA.raft} />
      {cages}
      <path d={halfPolePath} {...KERAMBA.halfPole} />
      <path d={thirdPolePath} {...KERAMBA.thirdPole} />
      <Label x={halfLabelX} {...KERAMBA.halfLabel} />
      <Label x={sumLabelX} {...KERAMBA.sumLabel} />
    </>
  );
}

const MIRROR = {
  glass: { d: `M${X + 4} ${Y(0) + 3} L${X + 8} ${Y(0) - 3}`, stroke: INK.soft, strokeWidth: "1.4" },
  pointer: { d: `M${X - 3} ${Y(-1 / 2)} h6 L${X + 12} ${Y(-1 / 2) + 4} h2`, stroke: INK.primary, strokeWidth: "0.9" },
  label: { x: X + 15, y: Y(-1 / 2) + 5.4, v: fracText(frac(-1, 2)), color: INK.primary, anchor: "start" },
} as const;

/** Step 6 · the mirror at tanda nol turns the level 1/2 into −1/2. */
function Mirror() {
  return (
    <>
      <path {...MIRROR.glass} />
      <path {...MIRROR.pointer} />
      <Label {...MIRROR.label} />
    </>
  );
}

export function LimbotoGaugeDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <Post />)
    .with(2, () => (
      <>
        <Post />
        <Flood />
      </>
    ))
    .with(3, () => (
      <>
        <Post />
        <Flood />
        <Ribbons />
      </>
    ))
    .with(4, () => (
      <>
        <Post />
        <Flood />
        <Ribbons />
        <House />
      </>
    ))
    .with(5, () => (
      <>
        <Post />
        <Flood />
        <Ribbons />
        <House />
        <Keramba />
      </>
    ))
    .otherwise(() => (
      <>
        <Post />
        <Flood />
        <Ribbons />
        <House />
        <Keramba />
        <Mirror />
      </>
    ));
}
