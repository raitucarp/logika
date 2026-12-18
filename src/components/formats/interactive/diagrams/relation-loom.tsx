import React from "react";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { BLACK, GOLD, INK, Peg, RED, ROW, Rope, top, type Pt } from "./relation-loom-parts";

function PegBoard() {
  const pegs = map(ROW, (p) => <Peg key={p[0]} at={p} />);
  return (
    <>
      <path d="M8 66 H112" stroke={INK} strokeWidth="2" />
      {pegs}
      <Rope p={top(ROW[0])} q={top(ROW[1])} color={RED} />
      <Rope p={top(ROW[1])} q={top(ROW[2])} color={RED} />
      <Rope p={top(ROW[2])} q={top(ROW[3])} color={RED} />
      <Rope p={top(ROW[1])} q={top(ROW[0])} color={BLACK} bend={22} />
      <Rope p={top(ROW[3])} q={top(ROW[1])} color={BLACK} bend={34} />
    </>
  );
}

function Turntable() {
  const pegs = map(ROW.slice(0, 3), (p) => <Peg key={p[0]} at={[p[0] + 14, 64]} />);
  return (
    <>
      <ellipse cx={60} cy={66} rx={50} ry={9} stroke={INK} strokeWidth="2" />
      {pegs}
      <Rope p={top([60, 64])} q={top([32, 64])} color={GOLD} />
      <Rope p={top([88, 64])} q={top([60, 64])} color={GOLD} />
      <Rope p={top([32, 64])} q={top([60, 64])} color={GOLD} bend={-8} isDashed />
      <path d="M20 22 Q60 4 100 22" stroke={GOLD} strokeWidth="1.6" />
      <path d="M24 16 L19 22 L26 25 M96 16 L101 22 L94 25" stroke={GOLD} strokeWidth="1.6" />
    </>
  );
}

function Fence() {
  const pegs = map(ROW, (p) => <Peg key={p[0]} at={p} />);
  return (
    <>
      <path d="M8 66 H112" stroke={INK} strokeWidth="2" />
      <path d="M8 70 Q8 30 44 28 Q86 28 86 52 V70" stroke="var(--accent-gold)" strokeWidth="1.6" strokeDasharray="1.5 2.5" />
      {pegs}
      <Rope p={top(ROW[0])} q={top(ROW[1])} color={RED} />
      <Rope p={top(ROW[1])} q={top(ROW[2])} color={RED} />
      <Rope p={top(ROW[2])} q={top(ROW[3])} color={RED} isDashed />
      <path d="M84 40 L94 52 M94 40 L84 52" stroke={INK} strokeWidth="2" />
    </>
  );
}

/** The three pegs beside the basket. */
const BASKET_PEGS: Pt[] = [[14, 64], [30, 64], [46, 64]];

function Basket() {
  const pegs = map(BASKET_PEGS, (p, i) => {
    const pegCap = i < 2 ? GOLD : INK;
    return <Peg key={p[0]} at={p} cap={pegCap} />;
  });
  return (
    <>
      <path d="M8 66 H112" stroke={INK} strokeWidth="2" />
      {pegs}
      <path d="M72 46 L76 66 H104 L108 46 Z" stroke={INK} strokeWidth="1.8" fill="color-mix(in srgb, var(--accent-gold) 14%, transparent)" />
      <circle cx={84} cy={58} r={3.4} fill={RED} stroke="none" />
      <circle cx={96} cy={58} r={3.4} fill={RED} stroke="none" />
      <Rope p={top([14, 64])} q={[84, 50]} color={RED} bend={16} />
      <Rope p={top([30, 64])} q={[96, 50]} color={RED} bend={8} />
    </>
  );
}

function KnotRack() {
  const cols = [16, 60, 104];
  const poles = map(cols, (x) => <path key={x} d={`M${x} 76 V24`} stroke={INK} strokeWidth="2.2" />);
  const knots = map(cols, (x) => map([34, 52, 70], (y) => <circle key={`${x}-${y}`} cx={x} cy={y} r={2.4} fill={INK} stroke="none" />));
  return (
    <>
      {poles}
      {knots}
      <Rope p={[16, 34]} q={[58, 52]} color={RED} bend={-6} />
      <Rope p={[62, 52]} q={[102, 34]} color={BLACK} bend={-6} />
      <circle cx={60} cy={52} r={3.6} fill={GOLD} stroke="none" />
      <Rope p={[16, 30]} q={[104, 30]} color={GOLD} bend={18} />
    </>
  );
}

function ClosureBeam() {
  const pegs = map(ROW, (p) => <Peg key={p[0]} at={[p[0], 72]} />);
  const ropes = map([0, 1, 2], (i) => <Rope key={i} p={top([ROW[i][0], 72])} q={top([ROW[i + 1][0], 72])} color={RED} bend={6} />);
  return (
    <>
      <rect x={14} y={8} width={92} height={10} rx={5} stroke={INK} strokeWidth="1.8" />
      <rect x={22} y={8} width={22} height={10} fill={RED} stroke="none" opacity={0.8} />
      <rect x={50} y={8} width={18} height={10} fill={GOLD} stroke="none" opacity={0.8} />
      <rect x={74} y={8} width={12} height={10} fill={GOLD} stroke="none" opacity={0.8} />
      <path d="M8 74 H112" stroke={INK} strokeWidth="2" />
      {pegs}
      {ropes}
      <Rope p={top([ROW[0][0], 72])} q={top([ROW[2][0], 72])} color={GOLD} bend={16} />
      <Rope p={top([ROW[1][0], 72])} q={top([ROW[3][0], 72])} color={GOLD} bend={16} />
      <Rope p={top([ROW[0][0], 72])} q={top([ROW[3][0], 72])} color={GOLD} bend={26} />
    </>
  );
}

export function RelationLoomDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <PegBoard />)
    .with(2, () => <Turntable />)
    .with(3, () => <Fence />)
    .with(4, () => <Basket />)
    .with(5, () => <KnotRack />)
    .otherwise(() => <ClosureBeam />);
}
