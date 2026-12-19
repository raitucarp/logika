import React from "react";
import { filter, map } from "lodash-es";
import { match } from "ts-pattern";
import {
  BOARD_SIZE,
  HARIS_LINE,
  HARIS_SLIPS,
  NATS,
  RABU_LINE,
  RABU_SLIP,
  RACK_BALANCES,
  plateNum,
} from "@/components/assembly3d/sculpt-muncar-example";
import { balanceOf } from "@/components/formats/labs/int-math";
import type { DiagramStepProps } from "./diagram-step";
import { INK, NO_OUTLINE } from "./inks";
import { IN, OUT, px, py, bx, Num, Hall, Board, Crates, ClassLine } from "./muncar-ledger-parts";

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
  match(Math.sign(balance))
    .with(-1, () => OUT)
    .with(1, () => IN)
    .otherwise(() => INK.gold);

const BOXES = {
  sheet: { width: 4, height: 2.4, fill: INK.raised, stroke: INK.soft, strokeWidth: "0.3" },
  box: { y: 12, width: 5, height: 6, rx: 0.6, fill: "none", stroke: INK.soft, strokeWidth: "0.6" },
  plate: { y: 24, size: 3.4 },
} as const;

/** Step 5 · Mbah Sumi's boxes −3 … +5 with the three slips filed. */
function Boxes() {
  const filed = [...HARIS_SLIPS, RABU_SLIP];
  const rackBoxes = map(RACK_BALANCES, (d) => {
    const balanceColor = balanceColorOf(d);
    const filedSheets = map(
      filter(filed, (s) => balanceOf(s) === d),
      (s, i) => {
        const sheet = { x: bx(d) - 2 + i * 0.8, y: 9.5 - i * 1.6 };
        return <rect key={i} {...sheet} {...BOXES.sheet} />;
      },
    );
    const boxX = bx(d) - 2.5;
    return (
      <g key={d}>
        <rect x={boxX} {...BOXES.box} />
        <Num x={bx(d)} {...BOXES.plate} v={plateNum(d)} color={balanceColor} />
        {filedSheets}
      </g>
    );
  });
  return <>{rackBoxes}</>;
}

const RAIL = {
  zeroPeg: { cy: py(0), r: 1.5, fill: INK.gold, stroke: NO_OUTLINE },
  rail: { d: `M${px(0) - 2} ${py(0) + 2.6} H${px(BOARD_SIZE - 1) + 2}`, stroke: INK.gold, strokeWidth: "1.2" },
  rule: { x: 38, y: 16, v: "n ↦ [n, 0]", color: INK.gold, size: 4.4 },
} as const;

/** Step 6 · the gold rail along keluar = 0: n ↦ [n, 0]. */
function Rail() {
  const zeroPegs = map(NATS, (n) => <circle key={n} cx={px(n)} {...RAIL.zeroPeg} />);
  return (
    <>
      <path {...RAIL.rail} />
      {zeroPegs}
      <Num {...RAIL.rule} />
    </>
  );
}

export function MuncarLedgerDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <Hall />)
    .with(2, () => (
      <>
        <Hall />
        <Board />
      </>
    ))
    .with(3, () => (
      <>
        <Hall />
        <Board />
        <Crates />
      </>
    ))
    .with(4, () => (
      <>
        <Hall />
        <Board />
        <Crates />
        <Ropes />
      </>
    ))
    .with(5, () => (
      <>
        <Hall />
        <Board />
        <Crates />
        <Ropes />
        <Boxes />
      </>
    ))
    .otherwise(() => (
      <>
        <Hall />
        <Board />
        <Crates />
        <Ropes />
        <Boxes />
        <Rail />
      </>
    ));
}
