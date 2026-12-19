import React from "react";
import { flatMap, range } from "lodash-es";
import { INK, NO_OUTLINE, washOf } from "./inks";

const STEP_X = [26, 48, 70, 92];

const STEP_TOP = [62, 52, 42, 32];

const ORDER_STAIR = {
  block: { width: "20", rx: "2", stroke: INK.soft, strokeWidth: "1.5", fill: washOf(INK.gold, 12) },
  arc: { stroke: INK.gold, strokeWidth: "1.2" },
  dot: { r: "3.2", fill: INK.secondary, stroke: NO_OUTLINE },
} as const;

export function OrderStair() {
  const stairBlocks = STEP_X.map((x, i) => {
    const block = { x: x - 10, y: STEP_TOP[i], height: 72 - STEP_TOP[i] };
    return <rect key={x} {...block} {...ORDER_STAIR.block} />;
  });
  const stepArcs = flatMap(range(4), (n) =>
    range(n + 1, 4).map((m) => {
      const arcKey = `${n}-${m}`;
      const arcPath = `M${STEP_X[n]} ${STEP_TOP[n] - 4} Q${(STEP_X[n] + STEP_X[m]) / 2} ${STEP_TOP[m] - 8 - (m - n) * 5} ${STEP_X[m]} ${STEP_TOP[m] - 4}`;
      return <path key={arcKey} d={arcPath} {...ORDER_STAIR.arc} />;
    }),
  );
  const stepDots = STEP_X.map((x, i) => {
    const dotKey = `b-${x}`;
    const dotCy = STEP_TOP[i] - 4;
    return <circle key={dotKey} cx={x} cy={dotCy} {...ORDER_STAIR.dot} />;
  });
  return (
    <>
      {stairBlocks}
      {stepArcs}
      {stepDots}
    </>
  );
}

const CHEST = {
  body: { y: "30", width: "42", height: "34", rx: "4", strokeWidth: "2" },
  smallBox: { y: "38", width: "11", height: "12", rx: "2", stroke: INK.soft, strokeWidth: "1.3" },
  loneItem: { cy: "44", r: "3", stroke: NO_OUTLINE },
  bigBox: { y: "38", width: "18", height: "12", rx: "2", stroke: INK.soft, strokeWidth: "1.3" },
  firstItem: { cy: "44", r: "3", fill: INK.strong, stroke: NO_OUTLINE },
  secondItem: { cy: "44", r: "3", fill: INK.gold, stroke: NO_OUTLINE },
} as const;

function Chest({ x, lone, tone }: { readonly x: number; readonly lone: string; readonly tone: string }) {
  const bodyFill = washOf(tone, 10);
  const smallBoxX = x + 5;
  const loneItemCx = x + 10.5;
  const bigBoxX = x + 19;
  const firstItemCx = x + 24;
  const secondItemCx = x + 32;
  return (
    <>
      <rect x={x} {...CHEST.body} stroke={tone} fill={bodyFill} />
      <rect x={smallBoxX} {...CHEST.smallBox} />
      <circle cx={loneItemCx} {...CHEST.loneItem} fill={lone} />
      <rect x={bigBoxX} {...CHEST.bigBox} />
      <circle cx={firstItemCx} {...CHEST.firstItem} />
      <circle cx={secondItemCx} {...CHEST.secondItem} />
    </>
  );
}

const TWIN_CHESTS = {
  leftChest: { x: 10, lone: INK.strong, tone: INK.primary },
  rightChest: { x: 68, lone: INK.gold, tone: INK.secondary },
  unequal: { d: "M55 43 H65 M55 49 H65 M63 38 L57 54", stroke: INK.primary, strokeWidth: "1.6" },
} as const;

export function TwinChests() {
  return (
    <>
      <Chest {...TWIN_CHESTS.leftChest} />
      <Chest {...TWIN_CHESTS.rightChest} />
      <path {...TWIN_CHESTS.unequal} />
    </>
  );
}
