import React from "react";
import { flatMap, map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { INK, NO_OUTLINE, washOf } from "./inks";

const PAIR_POSTS = {
  ground: { x1: "14", y1: "66", x2: "106", y2: "66", stroke: INK.border, strokeWidth: "1.4" },
  tallPost: { x: "26", y: "20", width: "12", height: "46", rx: "3", fill: washOf(INK.primary, 30), stroke: INK.primary },
  shortPost: { x: "82", y: "38", width: "12", height: "28", rx: "3", fill: washOf(INK.secondary, 30), stroke: INK.secondary },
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
  chest: { x: "10", y: "14", width: "100", height: "58", rx: "10", stroke: INK.gold, strokeWidth: "2", fill: washOf(INK.gold, 10) },
  singleBox: { x: "18", y: "26", width: "30", height: "36", rx: "7", stroke: INK.primary, fill: washOf(INK.primary, 14) },
  pairBox: { x: "56", y: "26", width: "46", height: "36", rx: "7", stroke: INK.secondary, fill: washOf(INK.secondary, 14) },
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

const TWO_PIERS = {
  rowLamp: { cx: "24", r: "4.5", fill: INK.primary, stroke: NO_OUTLINE },
  columnLamp: { cy: "16", r: "4.5", fill: INK.secondary, stroke: NO_OUTLINE },
  rowPier: { d: "M24 16 V72", stroke: INK.primary, strokeWidth: "3.2", strokeLinecap: "round" },
  columnPier: { d: "M24 16 H106", stroke: INK.secondary, strokeWidth: "3.2", strokeLinecap: "round" },
} as const;

/** Step 3 · two piers at right angles: A runs down the left side, B along the far side. */
function TwoPiers() {
  const rowLamps = map([38, 58], (y) => <circle key={y} {...TWO_PIERS.rowLamp} cy={y} />);
  const columnLamps = map([48, 72, 96], (x) => <circle key={x} cx={x} {...TWO_PIERS.columnLamp} />);
  return (
    <>
      <path {...TWO_PIERS.rowPier} />
      <path {...TWO_PIERS.columnPier} />
      {rowLamps}
      {columnLamps}
    </>
  );
}

const GRID_FLOOR = {
  tile: { width: "20", height: "16", rx: "3", stroke: INK.gold, strokeWidth: "1.2" },
  piers: { d: "M24 16 V72 M24 16 H106", stroke: INK.border, strokeWidth: "1.6" },
} as const;

/** Step 4 · the bridge floor: one plank for every pair, 2 rows × 3 columns = 6 planks. */
function GridFloor() {
  const cells = flatMap(range(2), (r) => map(range(3), (c) => ({ r, c })));
  const gridTiles = map(cells, ({ r, c }) => {
    const tileFill = washOf(r === 0 ? INK.primary : INK.secondary, 22 + c * 10);
    const tileKey = `${r}-${c}`;
    const tile = { x: 38 + c * 24, y: 28 + r * 20 };
    return <rect key={tileKey} {...tile} {...GRID_FLOOR.tile} fill={tileFill} />;
  });
  return (
    <>
      <path {...GRID_FLOOR.piers} />
      {gridTiles}
    </>
  );
}

const LANTERN_CUBE = {
  lantern: { r: "4.6", stroke: INK.gold, strokeWidth: "1" },
  cubeEdges: { d: "M46 60 H72 L86 48 V22 H60 L46 34 Z M72 60 V34 H46 M72 34 L86 22", stroke: INK.border, strokeWidth: "1.2" },
} as const;

/** Step 5 · a lantern tower of 2 × 2 × 2 = 8 triples, drawn as an isometric cube. */
function LanternCube() {
  const pts = flatMap(range(2), (z) => flatMap(range(2), (y) => map(range(2), (x) => ({ x, y, z }))));
  const iso = ({ x, y, z }: { readonly x: number; readonly y: number; readonly z: number }) => ({
    cx: 46 + x * 26 + z * 14,
    cy: 60 - y * 26 - z * 12,
  });
  const cubeLanterns = map(pts, (p) => {
    const { cx, cy } = iso(p);
    const lanternFill = p.x === 0 ? INK.primary : INK.secondary;
    const lanternKey = `${p.x}${p.y}${p.z}`;
    return <circle key={lanternKey} cx={cx} cy={cy} {...LANTERN_CUBE.lantern} fill={lanternFill} />;
  });
  return (
    <>
      <path {...LANTERN_CUBE.cubeEdges} />
      {cubeLanterns}
    </>
  );
}

export function CoordinateBridgeDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <PairPosts />)
    .with(2, () => <NestedChest />)
    .with(3, () => <TwoPiers />)
    .with(4, () => <GridFloor />)
    .otherwise(() => <LanternCube />);
}
