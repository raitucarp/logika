import React from "react";
import { flatMap, map, range, round, take } from "lodash-es";
import { match } from "ts-pattern";
import { teaHex } from "@/components/formats/labs/rat-tea";
import type { DiagramStepProps } from "./diagram-step";
import {
  LIGHT, LIGHT_CLASS, STRONG, STRONG_CLASS, THIRD, TURNED, WHOLE, productOf, sumOf, writeClass, writeValue, type KerinciPair,
} from "@/components/assembly3d/sculpt-kerinci-example";

const INK = "var(--ink-secondary)";
const GOLD = "var(--accent-gold)";
const RED = "var(--accent-primary)";
const WOOD = "color-mix(in srgb, var(--accent-gold) 22%, transparent)";
/** Peg ⟨a, b⟩ on the board (−6 ≤ a ≤ 6, −4 ≤ b ≤ 4), the origin at (60, 25). */
const peg = (a: number, b: number) => ({ x: 60 + a * 4, y: round(25 - b * 4.4, 2) });

function Txt({ x, y, v, color = INK, size = 3.6 }: { readonly x: number; readonly y: number; readonly v: string; readonly color?: string; readonly size?: number }) {
  return <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight="bold" fill={color} stroke="none">{v}</text>;
}

/** A small glass of blend p standing with its foot at (x, y). */
function Glass({ x, y, p }: { readonly x: number; readonly y: number; readonly p: KerinciPair }) {
  return (
    <g>
      <path d={`M${x - 2.4} ${y - 7} L${x + 2.4} ${y - 7} L${x + 2} ${y} L${x - 2} ${y} Z`} fill="none" stroke={INK} strokeWidth="0.5" />
      <path d={`M${x - 2.2} ${y - 5} L${x + 2.2} ${y - 5} L${x + 1.9} ${y - 0.4} L${x - 1.9} ${y - 0.4} Z`} fill={teaHex(p)} stroke="none" />
    </g>
  );
}

/** Step 1 · the bench in three-quarter view: its top, front edge and legs. */
function Bench() {
  const benchLegs = map([10, 110, 20, 100], (x, i) => {
    const legPath = `M${x} 67 V${i < 2 ? 82 : 77}`;
    return <path key={x} d={legPath} stroke={INK} strokeWidth="1.6" />;
  });
  return (
    <>
      <path d="M14 50 L106 50 L114 64 L6 64 Z" fill={WOOD} stroke={INK} strokeWidth="0.8" />
      <path d="M6 64 L114 64 L114 67 L6 67 Z" fill={WOOD} stroke={INK} strokeWidth="0.6" />
      {benchLegs}
    </>
  );
}

/** Step 2 · the pegboard: the row b = 0 red, the class [3, 2] gold along a cord through the origin. */
function Board() {
  const end = peg(STRONG.a * 2.1, STRONG.b * 2.1);
  const start = peg(-STRONG.a * 2.1, -STRONG.b * 2.1);
  const emptyPegs = flatMap(range(-4, 5), (b) => map(range(-6, 7), (a) => (b === 0 ? null : <circle key={`${a},${b}`} cx={peg(a, b).x} cy={peg(a, b).y} r={0.45} fill={INK} stroke="none" />)));
  const classPegs = map(flatMap(take(STRONG_CLASS, 2), (p) => [p, { a: -p.a, b: -p.b }]), (p) => <circle key={`g${p.a},${p.b}`} cx={peg(p.a, p.b).x} cy={peg(p.a, p.b).y} r={1.3} fill={GOLD} stroke="none" />);
  return (
    <>
      <rect x={32} y={3} width={56} height={44} rx={1.5} fill="var(--bg-elevated)" stroke={INK} strokeWidth="0.8" />
      <path d="M33 25 H87" stroke={RED} strokeWidth="1.4" />
      {emptyPegs}
      <path d={`M${start.x} ${start.y} L${end.x} ${end.y}`} stroke={GOLD} strokeWidth="0.9" />
      {classPegs}
    </>
  );
}

/** Steps 3 and 4 · a rack of three equally strong glasses, its value written under it. */
function Rack({ x, members }: { readonly x: number; readonly members: KerinciPair[] }) {
  const glasses = map(members, (p, i) => <Glass key={i} x={x + (i - 1) * 6.5} y={55} p={p} />);
  return (
    <>
      <path d={`M${x - 10} 55.6 H${x + 10}`} stroke={INK} strokeWidth="1.2" />
      {glasses}
      <Txt x={x} y={60.6} v={writeValue(members[0])} />
    </>
  );
}

/** Step 5 · the kettle of the double tea [1, 2] + [1, 3] = [5, 6], the cup of the product [3, 2] × [2, 3] = [6, 6]. */
function Pot() {
  const sum = sumOf(LIGHT, THIRD);
  return (
    <>
      <ellipse cx={95} cy={52} rx={5} ry={3.6} fill={teaHex(sum)} stroke={INK} strokeWidth="0.6" />
      <path d="M100 51 L104 47" stroke={INK} strokeWidth="1" />
      <Txt x={99} y={46.5} v={writeClass(sum)} size={3.2} />
      <Glass x={106} y={60} p={productOf(STRONG, TURNED)} />
    </>
  );
}

/** Step 6 · the plank of integers poured as [i, 1]. */
function Plank() {
  const wholeGlasses = map(WHOLE, (i, k) => {
    const wholeRatio = { a: i, b: 1 };
    return <Glass key={i} x={74 + k * 8} y={62.6} p={wholeRatio} />;
  });
  return (
    <>
      <path d="M68 63.2 H96" stroke={INK} strokeWidth="1.2" />
      {wholeGlasses}
      <Txt x={82} y={73} v="[i, 1]" color={GOLD} />
    </>
  );
}

export function KerinciBlendDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <Bench />)
    .with(2, () => <><Board /><Bench /></>)
    .with(3, () => <><Board /><Bench /><Rack x={27} members={STRONG_CLASS} /></>)
    .with(4, () => <><Board /><Bench /><Rack x={27} members={STRONG_CLASS} /><Rack x={57} members={LIGHT_CLASS} /></>)
    .with(5, () => <><Board /><Bench /><Rack x={27} members={STRONG_CLASS} /><Rack x={57} members={LIGHT_CLASS} /><Pot /></>)
    .otherwise(() => <><Board /><Bench /><Rack x={27} members={STRONG_CLASS} /><Rack x={57} members={LIGHT_CLASS} /><Pot /><Plank /></>);
}
