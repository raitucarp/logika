import React from "react";
import { map } from "lodash-es";
import { match } from "ts-pattern";

type Pt = [number, number];
/** P: red threads of the morning boats; Q: black threads of the evening boats. */
const RED = "var(--accent-primary)";
const BLACK = "var(--ink-primary)";
const GOLD = "var(--accent-gold)";
const INK = "var(--ink-secondary)";

/** A peg seen from the front: a short post with a round cap. */
function Peg({ at: [x, y], cap = GOLD }: { at: Pt; cap?: string }) {
  return (
    <g>
      <path d={`M${x} ${y} V${y - 10}`} stroke={INK} strokeWidth="2.2" />
      <circle cx={x} cy={y - 12} r={2.6} fill={cap} stroke="none" />
    </g>
  );
}

/** A curved rope from p to q with an arrow-head at q; `bend` lifts the curve. */
function Rope({ p, q, color, bend = 10, dashed = false }: { p: Pt; q: Pt; color: string; bend?: number; dashed?: boolean }) {
  const [mx, my] = [(p[0] + q[0]) / 2, Math.min(p[1], q[1]) - bend];
  const dx = q[0] - mx;
  const dy = q[1] - my;
  const len = Math.hypot(dx, dy) || 1;
  const [ux, uy] = [dx / len, dy / len];
  const head = `M${q[0] - ux * 4 - uy * 2.4} ${q[1] - uy * 4 + ux * 2.4} L${q[0]} ${q[1]} L${q[0] - ux * 4 + uy * 2.4} ${q[1] - uy * 4 - ux * 2.4}`;
  return (
    <g stroke={color} strokeWidth="1.8" fill="none" strokeDasharray={dashed ? "3 2.5" : undefined}>
      <path d={`M${p[0]} ${p[1]} Q${mx} ${my} ${q[0]} ${q[1]}`} />
      {!dashed && <path d={head} strokeLinejoin="round" />}
    </g>
  );
}

const ROW: Pt[] = [[18, 64], [46, 64], [74, 64], [102, 64]];
const top = ([x, y]: Pt): Pt => [x, y - 14];

function PegBoard() {
  return (
    <>
      <path d="M8 66 H112" stroke={INK} strokeWidth="2" />
      {map(ROW, (p) => <Peg key={p[0]} at={p} />)}
      <Rope p={top(ROW[0])} q={top(ROW[1])} color={RED} />
      <Rope p={top(ROW[1])} q={top(ROW[2])} color={RED} />
      <Rope p={top(ROW[2])} q={top(ROW[3])} color={RED} />
      <Rope p={top(ROW[1])} q={top(ROW[0])} color={BLACK} bend={22} />
      <Rope p={top(ROW[3])} q={top(ROW[1])} color={BLACK} bend={34} />
    </>
  );
}

function Turntable() {
  return (
    <>
      <ellipse cx={60} cy={66} rx={50} ry={9} stroke={INK} strokeWidth="2" />
      {map(ROW.slice(0, 3), (p) => <Peg key={p[0]} at={[p[0] + 14, 64]} />)}
      <Rope p={top([60, 64])} q={top([32, 64])} color={GOLD} />
      <Rope p={top([88, 64])} q={top([60, 64])} color={GOLD} />
      <Rope p={top([32, 64])} q={top([60, 64])} color={GOLD} bend={-8} dashed />
      <path d="M20 22 Q60 4 100 22" stroke={GOLD} strokeWidth="1.6" />
      <path d="M24 16 L19 22 L26 25 M96 16 L101 22 L94 25" stroke={GOLD} strokeWidth="1.6" />
    </>
  );
}

function Fence() {
  return (
    <>
      <path d="M8 66 H112" stroke={INK} strokeWidth="2" />
      <path d="M8 70 Q8 30 44 28 Q86 28 86 52 V70" stroke="var(--accent-gold)" strokeWidth="1.6" strokeDasharray="1.5 2.5" />
      {map(ROW, (p) => <Peg key={p[0]} at={p} />)}
      <Rope p={top(ROW[0])} q={top(ROW[1])} color={RED} />
      <Rope p={top(ROW[1])} q={top(ROW[2])} color={RED} />
      <Rope p={top(ROW[2])} q={top(ROW[3])} color={RED} dashed />
      <path d="M84 40 L94 52 M94 40 L84 52" stroke={INK} strokeWidth="2" />
    </>
  );
}

function Basket() {
  return (
    <>
      <path d="M8 66 H112" stroke={INK} strokeWidth="2" />
      {map([[14, 64], [30, 64], [46, 64]] as Pt[], (p, i) => <Peg key={p[0]} at={p} cap={i < 2 ? GOLD : INK} />)}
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
  return (
    <>
      {map(cols, (x) => <path key={x} d={`M${x} 76 V24`} stroke={INK} strokeWidth="2.2" />)}
      {map(cols, (x) => map([34, 52, 70], (y) => <circle key={`${x}-${y}`} cx={x} cy={y} r={2.4} fill={INK} stroke="none" />))}
      <Rope p={[16, 34]} q={[58, 52]} color={RED} bend={-6} />
      <Rope p={[62, 52]} q={[102, 34]} color={BLACK} bend={-6} />
      <circle cx={60} cy={52} r={3.6} fill={GOLD} stroke="none" />
      <Rope p={[16, 30]} q={[104, 30]} color={GOLD} bend={18} />
    </>
  );
}

function ClosureBeam() {
  return (
    <>
      <rect x={14} y={8} width={92} height={10} rx={5} stroke={INK} strokeWidth="1.8" />
      <rect x={22} y={8} width={22} height={10} fill={RED} stroke="none" opacity={0.8} />
      <rect x={50} y={8} width={18} height={10} fill={GOLD} stroke="none" opacity={0.8} />
      <rect x={74} y={8} width={12} height={10} fill={GOLD} stroke="none" opacity={0.8} />
      <path d="M8 74 H112" stroke={INK} strokeWidth="2" />
      {map(ROW, (p) => <Peg key={p[0]} at={[p[0], 72]} />)}
      {map([0, 1, 2], (i) => <Rope key={i} p={top([ROW[i][0], 72])} q={top([ROW[i + 1][0], 72])} color={RED} bend={6} />)}
      <Rope p={top([ROW[0][0], 72])} q={top([ROW[2][0], 72])} color={GOLD} bend={16} />
      <Rope p={top([ROW[1][0], 72])} q={top([ROW[3][0], 72])} color={GOLD} bend={16} />
      <Rope p={top([ROW[0][0], 72])} q={top([ROW[3][0], 72])} color={GOLD} bend={26} />
    </>
  );
}

export function RelationLoomDiagram({ stepNumber }: { stepNumber: number }) {
  return match(stepNumber)
    .with(1, () => <PegBoard />)
    .with(2, () => <Turntable />)
    .with(3, () => <Fence />)
    .with(4, () => <Basket />)
    .with(5, () => <KnotRack />)
    .otherwise(() => <ClosureBeam />);
}
