import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { INK, NO_OUTLINE, washOf } from "./inks";
import { LanternCube } from "./coordinate-bridge-parts";
import { GridFloor, TwoPiers } from "./coordinate-bridge-piers";

const PAIR_POSTS = {
  ground: { x1: "14", y1: "66", x2: "106", y2: "66", stroke: INK.border, strokeWidth: "1.4" },
  tallPost: {
    x: "26",
    y: "20",
    width: "12",
    height: "46",
    rx: "3",
    fill: washOf(INK.primary, 30),
    stroke: INK.primary,
  },
  shortPost: {
    x: "82",
    y: "38",
    width: "12",
    height: "28",
    rx: "3",
    fill: washOf(INK.secondary, 30),
    stroke: INK.secondary,
  },
  plank: { d: "M40 42 H78 M72 37 L79 42 L72 47", stroke: INK.gold, strokeWidth: "2.2", strokeLinecap: "round" },
  firstLamp: { cx: "32", cy: "16", r: "4", fill: INK.primary, stroke: NO_OUTLINE },
  secondLamp: { cx: "88", cy: "34", r: "4", fill: INK.secondary, stroke: NO_OUTLINE },
} as const;

/** Step 1 · two carved posts (first is tall, second is short) joined by a one-way plank. */
function PairPosts() {
  return (
    <>
      <line {...PAIR_POSTS.ground} />
      <rect {...PAIR_POSTS.tallPost} />
      <rect {...PAIR_POSTS.shortPost} />
      <path {...PAIR_POSTS.plank} />
      <circle {...PAIR_POSTS.firstLamp} />
      <circle {...PAIR_POSTS.secondLamp} />
    </>
  );
}

const NESTED_CHEST = {
  chest: {
    x: "10",
    y: "14",
    width: "100",
    height: "58",
    rx: "10",
    stroke: INK.gold,
    strokeWidth: "2",
    fill: washOf(INK.gold, 10),
  },
  singleBox: {
    x: "18",
    y: "26",
    width: "30",
    height: "36",
    rx: "7",
    stroke: INK.primary,
    fill: washOf(INK.primary, 14),
  },
  pairBox: {
    x: "56",
    y: "26",
    width: "46",
    height: "36",
    rx: "7",
    stroke: INK.secondary,
    fill: washOf(INK.secondary, 14),
  },
  firstInSingle: { cx: "33", cy: "44", r: "5", fill: INK.primary, stroke: NO_OUTLINE },
  firstInPair: { cx: "69", cy: "44", r: "5", fill: INK.primary, stroke: NO_OUTLINE },
  secondInPair: { cx: "89", cy: "44", r: "5", fill: INK.secondary, stroke: NO_OUTLINE },
} as const;

/** Step 2 · nested chest {{a}, {a, b}}: the first member sits in both inner boxes. */
function NestedChest() {
  return (
    <>
      <rect {...NESTED_CHEST.chest} />
      <rect {...NESTED_CHEST.singleBox} />
      <rect {...NESTED_CHEST.pairBox} />
      <circle {...NESTED_CHEST.firstInSingle} />
      <circle {...NESTED_CHEST.firstInPair} />
      <circle {...NESTED_CHEST.secondInPair} />
    </>
  );
}

const whenOne = () => <PairPosts />;
const whenTwo = () => <NestedChest />;
const whenThree = () => <TwoPiers />;
const whenFour = () => <GridFloor />;
const otherwiseLanternCube = () => <LanternCube />;

export function CoordinateBridgeDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, whenOne)
    .with(2, whenTwo)
    .with(3, whenThree)
    .with(4, whenFour)
    .otherwise(otherwiseLanternCube);
}
