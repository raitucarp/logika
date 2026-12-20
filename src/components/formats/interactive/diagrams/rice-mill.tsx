import React from "react";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { INK, NO_OUTLINE } from "./inks";
import { type Point, Sack, Bakul, Chute, Wheel, SACKS, BAKULS, Rack } from "./rice-mill-parts";

const BAKUL_ROW_SHELF = { d: "M4 76 H116", stroke: INK.soft, strokeWidth: "2" } as const;

function BakulRow() {
  const renderRowBakul = (bakul: Point) => <Bakul key={bakul[0]} at={bakul} />;
  const bakuls = map(BAKULS, renderRowBakul);
  return (
    <>
      <path {...BAKUL_ROW_SHELF} />
      {bakuls}
    </>
  );
}

const CHUTES = {
  fullBakul: { isFull: true },
  shelves: { d: "M8 24 H112 M4 78 H116", stroke: INK.soft, strokeWidth: "2" },
  firstChute: { from: [22, 26], to: [60, 64] },
  secondChute: { from: [48, 26], to: [60, 64] },
  thirdChute: { from: [74, 26], to: [26, 64] },
  fourthChute: { from: [100, 26], to: [94, 64] },
  strayChute: { from: [74, 26], to: [114, 70], color: INK.primary, isDashed: true },
  strayCross: { d: "M100 52 L108 60 M108 52 L100 60", stroke: INK.primary, strokeWidth: "2" },
} as const;

function Chutes() {
  const low: Point[] = [
    [26, 76],
    [60, 76],
    [94, 76],
  ];
  const renderSack = (sack: Point) => {
    const sackAt = [sack[0], 22] as const;
    return <Sack key={sack[0]} at={sackAt} />;
  };
  const sacks = map(SACKS, renderSack);
  const renderFullBakul = (point: Point) => <Bakul key={point[0]} at={point} {...CHUTES.fullBakul} />;
  const fullBakuls = map(low, renderFullBakul);
  return (
    <>
      <path {...CHUTES.shelves} />
      {sacks}
      {fullBakuls}
      <Chute {...CHUTES.firstChute} />
      <Chute {...CHUTES.secondChute} />
      <Chute {...CHUTES.thirdChute} />
      <Chute {...CHUTES.fourthChute} />
      <Chute {...CHUTES.strayChute} />
      <path {...CHUTES.strayCross} />
    </>
  );
}

const RANGE_ROPE = {
  shelf: { d: "M4 76 H116", stroke: INK.soft, strokeWidth: "2" },
  rope: { x: 27, y: 50, width: 66, height: 32, rx: 14, stroke: INK.gold, strokeWidth: "2", strokeDasharray: "4 3" },
  rail: { d: "M8 40 H112", stroke: INK.soft, strokeWidth: "1.2", strokeDasharray: "2 3" },
} as const;

function RangeRope() {
  const renderRangeBakul = (bakul: Point, index: number) => {
    const isInRange = index > 0 && index < 4;
    return <Bakul key={bakul[0]} at={bakul} isFull={isInRange} />;
  };
  const bakuls = map(BAKULS, renderRangeBakul);
  return (
    <>
      <path {...RANGE_ROPE.shelf} />
      {bakuls}
      <rect {...RANGE_ROPE.rope} />
      <path {...RANGE_ROPE.rail} />
    </>
  );
}

const PARITY_GATE = {
  shelf: { d: "M4 78 H116", stroke: INK.soft, strokeWidth: "2" },
  sack: { at: [60, 20] },
  spout: { d: "M60 22 V40", stroke: INK.secondary, strokeWidth: "2.2" },
  gate: { x: 52, y: 38, width: 16, height: 8, stroke: INK.soft, strokeWidth: "1.6" },
  lever: { d: "M58 40 L64 32", stroke: INK.gold, strokeWidth: "2.2" },
  evenChute: { from: [54, 46], to: [28, 66] },
  oddChute: { from: [66, 46], to: [92, 66], color: INK.primary },
  fullBakul: { at: [28, 78], isFull: true },
  emptyBakul: { at: [92, 78] },
  upperGrain: { cx: 10, cy: 56, r: 2.6, fill: INK.secondary, stroke: NO_OUTLINE },
  lowerGrain: { cx: 10, cy: 64, r: 2.6, fill: INK.secondary, stroke: NO_OUTLINE },
  oddGrain: { cx: 110, cy: 60, r: 2.6, fill: INK.primary, stroke: NO_OUTLINE },
} as const;

function ParityGate() {
  return (
    <>
      <path {...PARITY_GATE.shelf} />
      <Sack {...PARITY_GATE.sack} />
      <path {...PARITY_GATE.spout} />
      <rect {...PARITY_GATE.gate} />
      <path {...PARITY_GATE.lever} />
      <Chute {...PARITY_GATE.evenChute} />
      <Chute {...PARITY_GATE.oddChute} />
      <Bakul {...PARITY_GATE.fullBakul} />
      <Bakul {...PARITY_GATE.emptyBakul} />
      <circle {...PARITY_GATE.upperGrain} />
      <circle {...PARITY_GATE.lowerGrain} />
      <circle {...PARITY_GATE.oddGrain} />
    </>
  );
}

const whenOne = () => <Wheel />;
const whenTwo = () => <Rack />;
const whenThree = () => <BakulRow />;
const whenFour = () => <Chutes />;
const whenFive = () => <RangeRope />;
const otherwiseParityGate = () => <ParityGate />;

export function RiceMillDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, whenOne)
    .with(2, whenTwo)
    .with(3, whenThree)
    .with(4, whenFour)
    .with(5, whenFive)
    .otherwise(otherwiseParityGate);
}
