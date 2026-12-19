import React from "react";
import { map } from "lodash-es";
import { Peg, ROW, Rope, top, type Pt } from "./relation-loom-parts";
import { INK, NO_OUTLINE, washOf } from "./inks";

const PEG_BOARD = {
  board: { d: "M8 66 H112", stroke: INK.soft, strokeWidth: "2" },
  backRope: { p: top(ROW[1]), q: top(ROW[0]), color: INK.strong, bend: 22 },
  longBackRope: { p: top(ROW[3]), q: top(ROW[1]), color: INK.strong, bend: 34 },
} as const;

export function PegBoard() {
  const pegs = map(ROW, (p) => <Peg key={p[0]} at={p} />);
  return (
    <>
      <path {...PEG_BOARD.board} />
      {pegs}
      <Rope p={top(ROW[0])} q={top(ROW[1])} color={INK.primary} />
      <Rope p={top(ROW[1])} q={top(ROW[2])} color={INK.primary} />
      <Rope p={top(ROW[2])} q={top(ROW[3])} color={INK.primary} />
      <Rope {...PEG_BOARD.backRope} />
      <Rope {...PEG_BOARD.longBackRope} />
    </>
  );
}

const TURNTABLE = {
  plate: { cx: 60, cy: 66, rx: 50, ry: 9, stroke: INK.soft, strokeWidth: "2" },
  firstRope: { p: top([60, 64]), q: top([32, 64]), color: INK.gold },
  secondRope: { p: top([88, 64]), q: top([60, 64]), color: INK.gold },
  returnRope: { p: top([32, 64]), q: top([60, 64]), color: INK.gold, bend: -8, isDashed: true },
  turnArc: { d: "M20 22 Q60 4 100 22", stroke: INK.gold, strokeWidth: "1.6" },
  turnHeads: { d: "M24 16 L19 22 L26 25 M96 16 L101 22 L94 25", stroke: INK.gold, strokeWidth: "1.6" },
} as const;

export function Turntable() {
  const pegs = map(ROW.slice(0, 3), (p) => {
    const pegAt = [p[0] + 14, 64] as const;
    return <Peg key={p[0]} at={pegAt} />;
  });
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
  outsideRope: { p: top(ROW[2]), q: top(ROW[3]), color: INK.primary, isDashed: true },
  cross: { d: "M84 40 L94 52 M94 40 L84 52", stroke: INK.soft, strokeWidth: "2" },
} as const;

export function Fence() {
  const pegs = map(ROW, (p) => <Peg key={p[0]} at={p} />);
  return (
    <>
      <path {...FENCE.board} />
      <path {...FENCE.fence} />
      {pegs}
      <Rope p={top(ROW[0])} q={top(ROW[1])} color={INK.primary} />
      <Rope p={top(ROW[1])} q={top(ROW[2])} color={INK.primary} />
      <Rope {...FENCE.outsideRope} />
      <path {...FENCE.cross} />
    </>
  );
}

/** The three pegs beside the basket. */
const BASKET_PEGS: Pt[] = [
  [14, 64],
  [30, 64],
  [46, 64],
];

const BASKET = {
  board: { d: "M8 66 H112", stroke: INK.soft, strokeWidth: "2" },
  basket: { d: "M72 46 L76 66 H104 L108 46 Z", stroke: INK.soft, strokeWidth: "1.8", fill: washOf(INK.gold, 14) },
  leftBall: { cx: 84, cy: 58, r: 3.4, fill: INK.primary, stroke: NO_OUTLINE },
  rightBall: { cx: 96, cy: 58, r: 3.4, fill: INK.primary, stroke: NO_OUTLINE },
  leftRope: { p: top([14, 64]), q: [84, 50], color: INK.primary, bend: 16 },
  rightRope: { p: top([30, 64]), q: [96, 50], color: INK.primary, bend: 8 },
} as const;

export function Basket() {
  const pegs = map(BASKET_PEGS, (p, i) => {
    const pegCap = i < 2 ? INK.gold : INK.soft;
    return <Peg key={p[0]} at={p} cap={pegCap} />;
  });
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
