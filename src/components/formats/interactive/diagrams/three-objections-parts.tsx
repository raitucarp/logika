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

const renderStairBlock = (x: number, index: number) => {
  const block = { x: x - 10, y: STEP_TOP[index], height: 72 - STEP_TOP[index] };
  return <rect key={x} {...block} {...ORDER_STAIR.block} />;
};
const createStepArc = (index: number) => {
  const renderOtherIndex = (otherIndex: number) => {
    const arcKey = `${index}-${otherIndex}`;
    const arcPath = `M${STEP_X[index]} ${STEP_TOP[index] - 4} Q${(STEP_X[index] + STEP_X[otherIndex]) / 2} ${STEP_TOP[otherIndex] - 8 - (otherIndex - index) * 5} ${STEP_X[otherIndex]} ${STEP_TOP[otherIndex] - 4}`;
    return <path key={arcKey} d={arcPath} {...ORDER_STAIR.arc} />;
  };
  return range(index + 1, 4).map(renderOtherIndex);
};
const renderStepDot = (x: number, index: number) => {
  const dotKey = `b-${x}`;
  const dotCenterY = STEP_TOP[index] - 4;
  return <circle key={dotKey} cx={x} cy={dotCenterY} {...ORDER_STAIR.dot} />;
};

export function OrderStair() {
  const stairBlocks = STEP_X.map(renderStairBlock);
  const stepArcs = flatMap(range(4), createStepArc);
  const stepDots = STEP_X.map(renderStepDot);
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

interface ChestProps {
  readonly x: number;
  readonly lone: string;
  readonly tone: string;
}

function Chest({ x, lone, tone }: ChestProps) {
  const bodyFill = washOf(tone, 10);
  const smallBoxX = x + 5;
  const loneItemCenterX = x + 10.5;
  const bigBoxX = x + 19;
  const firstItemCenterX = x + 24;
  const secondItemCenterX = x + 32;
  return (
    <>
      <rect x={x} {...CHEST.body} stroke={tone} fill={bodyFill} />
      <rect x={smallBoxX} {...CHEST.smallBox} />
      <circle cx={loneItemCenterX} {...CHEST.loneItem} fill={lone} />
      <rect x={bigBoxX} {...CHEST.bigBox} />
      <circle cx={firstItemCenterX} {...CHEST.firstItem} />
      <circle cx={secondItemCenterX} {...CHEST.secondItem} />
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
