import React from "react";
import { constant, filter, map } from "lodash-es";
import { match } from "ts-pattern";
import {
  BOARD_SIZE,
  HARIS_LINE,
  HARIS_SLIPS,
  NATS,
  RABU_LINE,
  RABU_SLIP,
  RACK_BALANCES,
  plateNumber,
} from "@/components/assembly3d/sculpt-muncar-example";
import { balanceOf } from "@/components/formats/labs/integer-math";
import type { DiagramStepProps } from "./diagram-step";
import { INK, NO_OUTLINE } from "./inks";
import { IN, OUT, pegX, pegY, otherBoxX, Number, Hall, Board, Crates, ClassLine } from "./muncar-ledger-parts";
import type { IntegerSlip } from "@/data/schema/integers-lab";

/** Step 4 · the teal box [0, 2] through ⟨0, 2⟩ and ⟨4, 6⟩, and the gold box [5, 0] through ⟨7, 2⟩. */
function Ropes() {
  return (
    <>
      <ClassLine line={RABU_LINE} color={INK.gold} />
      <ClassLine line={HARIS_LINE} color={INK.secondary} />
    </>
  );
}

/** Out of the hall, into it, or balanced. */
const balanceColorOf = (balance: number) =>
  match(Math.sign(balance)).with(-1, constant(OUT)).with(1, constant(IN)).otherwise(constant(INK.gold));

const BOXES = {
  sheet: { width: 4, height: 2.4, fill: INK.raised, stroke: INK.soft, strokeWidth: "0.3" },
  box: { y: 12, width: 5, height: 6, rx: 0.6, fill: "none", stroke: INK.soft, strokeWidth: "0.6" },
  plate: { y: 24, size: 3.4 },
} as const;

/** Step 5 · Mbah Sumi's boxes −3 … +5 with the three slips filed. */
function Boxes() {
  const filed = [...HARIS_SLIPS, RABU_SLIP];
  const renderRackBox = (rackBalance: number) => {
    const balanceColor = balanceColorOf(rackBalance);
    const isFiledInBox = (slip: IntegerSlip) => balanceOf(slip) === rackBalance;
    const renderFiledSheet = (slip: IntegerSlip, index: number) => {
      const sheet = { x: otherBoxX(rackBalance) - 2 + index * 0.8, y: 9.5 - index * 1.6 };
      return <rect key={index} {...sheet} {...BOXES.sheet} />;
    };
    const filedSheets = map(filter(filed, isFiledInBox), renderFiledSheet);
    const boxX = otherBoxX(rackBalance) - 2.5;
    return (
      <g key={rackBalance}>
        <rect x={boxX} {...BOXES.box} />
        <Number x={otherBoxX(rackBalance)} {...BOXES.plate} content={plateNumber(rackBalance)} color={balanceColor} />
        {filedSheets}
      </g>
    );
  };
  const rackBoxes = map(RACK_BALANCES, renderRackBox);
  return <>{rackBoxes}</>;
}

const RAIL = {
  zeroPeg: { cy: pegY(0), r: 1.5, fill: INK.gold, stroke: NO_OUTLINE },
  rail: { d: `M${pegX(0) - 2} ${pegY(0) + 2.6} H${pegX(BOARD_SIZE - 1) + 2}`, stroke: INK.gold, strokeWidth: "1.2" },
  rule: { x: 38, y: 16, content: "n ↦ [n, 0]", color: INK.gold, size: 4.4 },
} as const;

const renderZeroPeg = (nat: number) => <circle key={nat} cx={pegX(nat)} {...RAIL.zeroPeg} />;

/** Step 6 · the gold rail along keluar = 0: n ↦ [n, 0]. */
function Rail() {
  const zeroPegs = map(NATS, renderZeroPeg);
  return (
    <>
      <path {...RAIL.rail} />
      {zeroPegs}
      <Number {...RAIL.rule} />
    </>
  );
}

const whenOne = () => <Hall />;
const whenTwo = () => (
  <>
    <Hall />
    <Board />
  </>
);
const whenThree = () => (
  <>
    <Hall />
    <Board />
    <Crates />
  </>
);
const whenFour = () => (
  <>
    <Hall />
    <Board />
    <Crates />
    <Ropes />
  </>
);
const whenFive = () => (
  <>
    <Hall />
    <Board />
    <Crates />
    <Ropes />
    <Boxes />
  </>
);
const otherwiseGoldRail = () => (
  <>
    <Hall />
    <Board />
    <Crates />
    <Ropes />
    <Boxes />
    <Rail />
  </>
);

export function MuncarLedgerDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, whenOne)
    .with(2, whenTwo)
    .with(3, whenThree)
    .with(4, whenFour)
    .with(5, whenFive)
    .otherwise(otherwiseGoldRail);
}
