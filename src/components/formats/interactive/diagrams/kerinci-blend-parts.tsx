import React from "react";
import { flatMap, map, range, round, take } from "lodash-es";
import { teaHex } from "@/components/formats/labs/rat-tea";
import { STRONG, STRONG_CLASS, writeValue, type KerinciPair } from "@/components/assembly3d/sculpt-kerinci-example";
import { INK, NO_OUTLINE, washOf } from "./inks";

const WOOD = washOf(INK.gold, 22);

/** Peg ⟨a, b⟩ on the board (−6 ≤ a ≤ 6, −4 ≤ b ≤ 4), the origin at (60, 25). */
const peg = (a: number, b: number) => ({ x: 60 + a * 4, y: round(25 - b * 4.4, 2) });

const TXT_LABEL = { textAnchor: "middle", fontWeight: "bold", stroke: NO_OUTLINE } as const;

export function Txt({
  x,
  y,
  v,
  color = INK.soft,
  size = 3.6,
}: {
  readonly x: number;
  readonly y: number;
  readonly v: string;
  readonly color?: string;
  readonly size?: number;
}) {
  return (
    <text x={x} y={y} {...TXT_LABEL} fontSize={size} fill={color}>
      {v}
    </text>
  );
}

const GLASS_CUP = { fill: "none", stroke: INK.soft, strokeWidth: "0.5" } as const;

/** A small glass of blend p standing with its foot at (x, y). */
export function Glass({ x, y, p }: { readonly x: number; readonly y: number; readonly p: KerinciPair }) {
  const cupPath = `M${x - 2.4} ${y - 7} L${x + 2.4} ${y - 7} L${x + 2} ${y} L${x - 2} ${y} Z`;
  const teaPath = `M${x - 2.2} ${y - 5} L${x + 2.2} ${y - 5} L${x + 1.9} ${y - 0.4} L${x - 1.9} ${y - 0.4} Z`;
  return (
    <g>
      <path d={cupPath} {...GLASS_CUP} />
      <path d={teaPath} fill={teaHex(p)} stroke={NO_OUTLINE} />
    </g>
  );
}

const BENCH = {
  leg: { stroke: INK.soft, strokeWidth: "1.6" },
  top: { d: "M14 50 L106 50 L114 64 L6 64 Z", fill: WOOD, stroke: INK.soft, strokeWidth: "0.8" },
  edge: { d: "M6 64 L114 64 L114 67 L6 67 Z", fill: WOOD, stroke: INK.soft, strokeWidth: "0.6" },
} as const;

/** Step 1 · the bench in three-quarter view: its top, front edge and legs. */
export function Bench() {
  const benchLegs = map([10, 110, 20, 100], (x, i) => {
    const legPath = `M${x} 67 V${i < 2 ? 82 : 77}`;
    return <path key={x} d={legPath} {...BENCH.leg} />;
  });
  return (
    <>
      <path {...BENCH.top} />
      <path {...BENCH.edge} />
      {benchLegs}
    </>
  );
}

const BOARD = {
  emptyPeg: { r: 0.45, fill: INK.soft, stroke: NO_OUTLINE },
  classPeg: { r: 1.3, fill: INK.gold, stroke: NO_OUTLINE },
  frame: { x: 32, y: 3, width: 56, height: 44, rx: 1.5, fill: INK.raised, stroke: INK.soft, strokeWidth: "0.8" },
  zeroRow: { d: "M33 25 H87", stroke: INK.primary, strokeWidth: "1.4" },
  cord: { stroke: INK.gold, strokeWidth: "0.9" },
} as const;

/** Step 2 · the pegboard: the row b = 0 red, the class [3, 2] gold along a cord through the origin. */
export function Board() {
  const end = peg(STRONG.a * 2.1, STRONG.b * 2.1);
  const start = peg(-STRONG.a * 2.1, -STRONG.b * 2.1);
  const emptyPegs = flatMap(range(-4, 5), (b) =>
    map(range(-6, 7), (a) => {
      const emptyPegKey = `${a},${b}`;
      return b === 0 ? null : <circle key={emptyPegKey} cx={peg(a, b).x} cy={peg(a, b).y} {...BOARD.emptyPeg} />;
    }),
  );
  const classPegs = map(
    flatMap(take(STRONG_CLASS, 2), (p) => [p, { a: -p.a, b: -p.b }]),
    (p) => {
      const classPegKey = `g${p.a},${p.b}`;
      return <circle key={classPegKey} cx={peg(p.a, p.b).x} cy={peg(p.a, p.b).y} {...BOARD.classPeg} />;
    },
  );
  const cordPath = `M${start.x} ${start.y} L${end.x} ${end.y}`;
  return (
    <>
      <rect {...BOARD.frame} />
      <path {...BOARD.zeroRow} />
      {emptyPegs}
      <path d={cordPath} {...BOARD.cord} />
      {classPegs}
    </>
  );
}

const RACK = {
  glass: { y: 55 },
  shelf: { stroke: INK.soft, strokeWidth: "1.2" },
  value: { y: 60.6 },
} as const;

/** Steps 3 and 4 · a rack of three equally strong glasses, its value written under it. */
export function Rack({ x, members }: { readonly x: number; readonly members: KerinciPair[] }) {
  const glasses = map(members, (p, i) => {
    const glassX = x + (i - 1) * 6.5;
    return <Glass key={i} x={glassX} {...RACK.glass} p={p} />;
  });
  const shelfPath = `M${x - 10} 55.6 H${x + 10}`;
  return (
    <>
      <path d={shelfPath} {...RACK.shelf} />
      {glasses}
      <Txt x={x} {...RACK.value} v={writeValue(members[0])} />
    </>
  );
}
