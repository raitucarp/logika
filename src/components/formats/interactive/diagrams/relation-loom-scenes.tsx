import React from "react";
import { map } from "lodash-es";
import { Peg, ROW, Rope, top, type Point } from "./relation-loom-parts";
import { INK, NO_OUTLINE, washOf } from "./inks";

const PEG_BOARD = {
  board: { d: "M8 66 H112", stroke: INK.soft, strokeWidth: "2" },
  backRope: { from: top(ROW[1]), to: top(ROW[0]), color: INK.strong, bend: 22 },
  longBackRope: { from: top(ROW[3]), to: top(ROW[1]), color: INK.strong, bend: 34 },
} as const;

export function PegBoard() {
  const renderRowPeg = (point: Point) => <Peg key={point[0]} at={point} />;
  const pegs = map(ROW, renderRowPeg);
  return (
    <>
      <path {...PEG_BOARD.board} />
      {pegs}
      <Rope from={top(ROW[0])} to={top(ROW[1])} color={INK.primary} />
      <Rope from={top(ROW[1])} to={top(ROW[2])} color={INK.primary} />
      <Rope from={top(ROW[2])} to={top(ROW[3])} color={INK.primary} />
      <Rope {...PEG_BOARD.backRope} />
      <Rope {...PEG_BOARD.longBackRope} />
    </>
  );
}

const TURNTABLE = {
  plate: { cx: 60, cy: 66, rx: 50, ry: 9, stroke: INK.soft, strokeWidth: "2" },
  firstRope: { from: top([60, 64]), to: top([32, 64]), color: INK.gold },
  secondRope: { from: top([88, 64]), to: top([60, 64]), color: INK.gold },
  returnRope: { from: top([32, 64]), to: top([60, 64]), color: INK.gold, bend: -8, isDashed: true },
  turnArc: { d: "M20 22 Q60 4 100 22", stroke: INK.gold, strokeWidth: "1.6" },
  turnHeads: { d: "M24 16 L19 22 L26 25 M96 16 L101 22 L94 25", stroke: INK.gold, strokeWidth: "1.6" },
} as const;

export function Turntable() {
  const renderTurntablePeg = (point: Point) => {
    const pegAt = [point[0] + 14, 64] as const;
    return <Peg key={point[0]} at={pegAt} />;
  };
  const pegs = map(ROW.slice(0, 3), renderTurntablePeg);
  return (
    <>
      <ellipse {...TURNTABLE.plate} />
      {pegs}
      <Rope {...TURNTABLE.firstRope} />
      <Rope {...TURNTABLE.secondRope} />
      <Rope {...TURNTABLE.returnRope} />
      <path {...TURNTABLE.turnArc} />
      <path {...TURNTABLE.turnHeads} />
    </>
  );
}

const FENCE = {
  board: { d: "M8 66 H112", stroke: INK.soft, strokeWidth: "2" },
  fence: { d: "M8 70 Q8 30 44 28 Q86 28 86 52 V70", stroke: INK.gold, strokeWidth: "1.6", strokeDasharray: "1.5 2.5" },
  outsideRope: { from: top(ROW[2]), to: top(ROW[3]), color: INK.primary, isDashed: true },
  cross: { d: "M84 40 L94 52 M94 40 L84 52", stroke: INK.soft, strokeWidth: "2" },
} as const;

export function Fence() {
  const renderRowPeg = (point: Point) => <Peg key={point[0]} at={point} />;
  const pegs = map(ROW, renderRowPeg);
  return (
    <>
      <path {...FENCE.board} />
      <path {...FENCE.fence} />
      {pegs}
      <Rope from={top(ROW[0])} to={top(ROW[1])} color={INK.primary} />
      <Rope from={top(ROW[1])} to={top(ROW[2])} color={INK.primary} />
      <Rope {...FENCE.outsideRope} />
      <path {...FENCE.cross} />
    </>
  );
}

/** The three pegs beside the basket. */
const BASKET_PEGS: Point[] = [
  [14, 64],
  [30, 64],
  [46, 64],
];

const BASKET = {
  board: { d: "M8 66 H112", stroke: INK.soft, strokeWidth: "2" },
  basket: { d: "M72 46 L76 66 H104 L108 46 Z", stroke: INK.soft, strokeWidth: "1.8", fill: washOf(INK.gold, 14) },
  leftBall: { cx: 84, cy: 58, r: 3.4, fill: INK.primary, stroke: NO_OUTLINE },
  rightBall: { cx: 96, cy: 58, r: 3.4, fill: INK.primary, stroke: NO_OUTLINE },
  leftRope: { from: top([14, 64]), to: [84, 50], color: INK.primary, bend: 16 },
  rightRope: { from: top([30, 64]), to: [96, 50], color: INK.primary, bend: 8 },
} as const;

export function Basket() {
  const renderBasketPeg = (basketPeg: Point, index: number) => {
    const pegCap = index < 2 ? INK.gold : INK.soft;
    return <Peg key={basketPeg[0]} at={basketPeg} cap={pegCap} />;
  };
  const pegs = map(BASKET_PEGS, renderBasketPeg);
  return (
    <>
      <path {...BASKET.board} />
      {pegs}
      <path {...BASKET.basket} />
      <circle {...BASKET.leftBall} />
      <circle {...BASKET.rightBall} />
      <Rope {...BASKET.leftRope} />
      <Rope {...BASKET.rightRope} />
    </>
  );
}
