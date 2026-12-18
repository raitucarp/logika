import React from "react";
import { filter, flatMap, join, map, range, round } from "lodash-es";
import { match } from "ts-pattern";
import { RUNNING_KAMPUNG, RUNNING_SHORTS, nobodysList } from "@/components/formats/labs/cnt-math";
import type { DiagramStepProps } from "./diagram-step";

const INK = "var(--ink-secondary)";
const GOLD = "var(--accent-gold)";
const RED = "var(--accent-primary)";
const TEAL = "var(--accent-secondary)";
const WALL = "color-mix(in srgb, var(--accent-gold) 16%, transparent)";
const COUNT = RUNNING_SHORTS.length;
const BAR = nobodysList(RUNNING_KAMPUNG);
/** The list nobody holds, as written on Bang Jali's scroll: {m}. */
const BAR_TEXT = `{${join(filter(RUNNING_SHORTS, (_, i) => BAR[i]), ", ")}}`;
const BASE = 60;

const houseX = (i: number) => 22 + i * 32;

function Num({ x, y, v, color = INK, size = 4.4 }: { readonly x: number; readonly y: number; readonly v: number | string; readonly color?: string; readonly size?: number }) {
  return <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight="bold" fill={color} stroke="none">{v}</text>;
}

/** The kampung lane by Setu Babakan: the lake behind, the ground, and the brick lane in front. */
function Lane() {
  const waves = map(range(3), (i) => <path key={i} d={`M${6 + i * 40} 14 q4 -2 8 0 t8 0`} stroke={TEAL} strokeWidth="0.7" opacity={0.7} />);
  const reeds = map(range(10), (i) => <path key={`b${i}`} d={`M${10 + i * 11} 73 v6`} stroke={INK} strokeWidth="0.4" opacity={0.6} />);
  return (
    <>
      {waves}
      <path d={`M2 ${BASE} H118`} stroke={INK} strokeWidth="0.9" />
      <rect x={4} y={73} width={112} height={6} rx={1} fill={WALL} stroke={INK} strokeWidth="0.9" />
      {reeds}
    </>
  );
}

/** The Betawi houses (rumah kebaya) of the lane, with a fringed gable roof and their marks b, m, j. */
function Houses() {
  const houses = map(range(COUNT), (i) => {
    const x = houseX(i);
    return (
      <g key={i}>
        <rect x={x - 8} y={BASE - 12} width={16} height={12} fill={WALL} stroke={INK} strokeWidth="0.9" />
        <rect x={x - 2} y={BASE - 8} width={4} height={8} stroke={INK} strokeWidth="0.6" />
        <path d={`M${x - 11} ${BASE - 11} L${x} ${BASE - 21} L${x + 11} ${BASE - 11} Z`} fill={WALL} stroke={RED} strokeWidth="0.9" />
        <path d={`M${x - 10} ${BASE - 10} h20`} stroke={INK} strokeWidth="0.6" strokeDasharray="1 1" />
        <Num x={x} y={BASE + 8} v={RUNNING_SHORTS[i]} />
      </g>
    );
  });
  return <>{houses}</>;
}

/** A rolled guest list over every door: g(x), the list of house x. */
function Scrolls() {
  const scrolls = map(range(COUNT), (i) => <rect key={i} x={houseX(i) - 3} y={BASE - 10.5} width={6} height={1.6} rx={0.8} fill={GOLD} stroke={INK} strokeWidth="0.3" />);
  return <>{scrolls}</>;
}

/** Ribbons from each house's roof to the houses on its list: g(b) = {b, m}, g(m) = {j}, g(j) = {b, m, j}. */
function Ribbons() {
  const arcs = flatMap(range(COUNT), (x) => map(filter(range(COUNT), (y) => y !== x && RUNNING_KAMPUNG[x][y]), (y) => ({ x, y })));
  const ribbonArcs = map(arcs, ({ x, y }) => {
    const a = houseX(x);
    const b = houseX(y);
    const lift = round(8 + Math.abs(b - a) * 0.22 + (b > a ? 4 : 0), 2);
    return <path key={`${x}-${y}`} d={`M${a} ${BASE - 21} Q${(a + b) / 2} ${BASE - 21 - lift} ${b} ${BASE - 21}`} stroke={TEAL} strokeWidth="0.9" />;
  });
  return <>{ribbonArcs}</>;
}

/** A lantern on each house that is on its own list (x ∈ g(x)): houses b and j. */
function Lanterns() {
  const lanterns = map(filter(range(COUNT), (i) => RUNNING_KAMPUNG[i][i]), (i) => <circle key={i} cx={houseX(i) + 6} cy={BASE - 6} r={1.8} fill={RED} stroke={GOLD} strokeWidth="0.5" />);
  return <>{lanterns}</>;
}

/** An umbul-umbul at each house on the list nobody holds (m), and Bang Jali's gold scroll of that list. */
function Umbul() {
  const banners = map(filter(range(COUNT), (i) => BAR[i]), (i) => (
    <g key={i}>
      <path d={`M${houseX(i) - 13} ${BASE} V${BASE - 24}`} stroke={INK} strokeWidth="0.6" />
      <rect x={houseX(i) - 12.7} y={BASE - 23} width={3} height={12} fill={GOLD} stroke={INK} strokeWidth="0.3" />
    </g>
  ));
  return (
    <>
      {banners}
      <rect x={100} y={6} width={18} height={6} rx={1.5} fill={GOLD} stroke={INK} strokeWidth="0.6" />
      <Num x={109} y={10.6} v={BAR_TEXT} size={3.6} />
    </>
  );
}

export function PalangInvitesDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <Lane />)
    .with(2, () => <><Lane /><Houses /></>)
    .with(3, () => <><Lane /><Houses /><Scrolls /></>)
    .with(4, () => <><Lane /><Houses /><Scrolls /><Ribbons /></>)
    .with(5, () => <><Lane /><Houses /><Scrolls /><Ribbons /><Lanterns /></>)
    .otherwise(() => <><Lane /><Houses /><Scrolls /><Ribbons /><Lanterns /><Umbul /></>);
}
