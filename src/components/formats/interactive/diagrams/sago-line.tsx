import React from "react";
import { map, range } from "lodash-es";
import { match } from "ts-pattern";

const TEAL = "var(--accent-secondary)";
const CORAL = "var(--accent-primary)";
const GOLD = "var(--accent-gold)";
const INK = "var(--ink-secondary)";
const PITH = "color-mix(in srgb, var(--accent-gold) 18%, transparent)";

/** The feast chain: trunks a–d → troughs p, q, r → pots u, v; f = a, b ↦ p, c ↦ q, d ↦ r; g = p ↦ u, q, r ↦ v. */
const F = [0, 0, 1, 2];
const G = [0, 1, 1];
const AY = [16, 32, 48, 64];
const BY = [24, 40, 56];
const CY = [32, 48];

function Log({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x - 10} y={y - 4} width={20} height={8} rx={2} fill={PITH} stroke={INK} strokeWidth="1.3" />
      <ellipse cx={x + 10} cy={y} rx={2} ry={4} fill="var(--bg-surface)" stroke={INK} strokeWidth="1" />
    </g>
  );
}

function Trough({ x, y }: { x: number; y: number }) {
  return <path d={`M${x - 9} ${y - 3} Q${x} ${y + 6} ${x + 9} ${y - 3}`} stroke={TEAL} strokeWidth="1.8" />;
}

function Pot({ x, y, empty = false }: { x: number; y: number; empty?: boolean }) {
  return (
    <g>
      <path d={`M${x - 6} ${y - 3} Q${x - 9} ${y + 7} ${x} ${y + 7} Q${x + 9} ${y + 7} ${x + 6} ${y - 3} Z`} stroke={INK} strokeWidth="1.4" strokeDasharray={empty ? "2 2" : undefined} />
      {!empty && <ellipse cx={x} cy={y - 3} rx={6} ry={1.8} fill="var(--bg-surface)" stroke={GOLD} strokeWidth="1" />}
    </g>
  );
}

const link = (x1: number, y1: number, x2: number, y2: number, color: string, key: string, lift = 0) => (
  <path key={key} d={`M${x1} ${y1} C${x1 + 10} ${y1 - lift} ${x2 - 10} ${y2 - lift} ${x2} ${y2}`} stroke={color} strokeWidth="1.3" />
);

function Rack() {
  return (
    <>
      <path d="M40 76 V10 M80 76 V10 M34 76 H86" stroke={INK} strokeWidth="2" />
      {map(AY, (y) => <Log key={y} x={60} y={y} />)}
    </>
  );
}

function Troughs() {
  return (
    <>
      {map(AY, (y) => <Log key={y} x={18} y={y} />)}
      {map(BY, (y) => <Trough key={y} x={78} y={y} />)}
      {map(F, (j, i) => link(30, AY[i], 68, BY[j], TEAL, `f${i}`))}
    </>
  );
}

function Pots() {
  return (
    <>
      {map(BY, (y) => <Trough key={y} x={30} y={y} />)}
      {map(CY, (y) => <Pot key={y} x={90} y={y} />)}
      {map(G, (k, j) => link(40, BY[j], 82, CY[k], CORAL, `g${j}`))}
    </>
  );
}

function Record() {
  const knots = [AY, BY, CY];
  const xs = [26, 60, 94];
  return (
    <>
      {map(xs, (x) => <path key={x} d={`M${x} 8 V76`} stroke={INK} strokeWidth="1.8" />)}
      <path d="M20 8 H100" stroke={INK} strokeWidth="2" />
      {map(F, (j, i) => link(26, AY[i], 60, BY[j], TEAL, `f${i}`))}
      {map(G, (k, j) => link(60, BY[j], 94, CY[k], CORAL, `g${j}`))}
      {map(F, (j, i) => link(26, AY[i], 94, CY[G[j]], GOLD, `d${i}`, 14))}
      {map(knots, (col, c) => map(col, (y) => <circle key={`${c}-${y}`} cx={xs[c]} cy={y} r={2.6} fill="var(--bg-surface)" stroke={INK} strokeWidth="1.2" />))}
    </>
  );
}

function Mats() {
  const bowls = (n: number, x0: number) =>
    map(range(n), (i) => <ellipse key={`${x0}-${i}`} cx={x0 + (i % 4) * 11} cy={34 + Math.floor(i / 4) * 14} rx={4} ry={2.6} fill={PITH} stroke={INK} strokeWidth="1.1" />);
  return (
    <>
      <rect x={6} y={22} width={50} height={40} rx={3} stroke={INK} strokeWidth="1.4" />
      <rect x={64} y={22} width={50} height={40} rx={3} stroke={INK} strokeWidth="1.4" />
      {bowls(8, 15)}
      {bowls(7, 73)}
      <circle cx={31} cy={72} r={3} fill={GOLD} stroke="none" />
      {map(range(4), (i) => <path key={`l${i}`} d={`M${12 + i * 3} 56 V60`} stroke={INK} strokeWidth="1" />)}
      {map(range(3), (i) => <path key={`r${i}`} d={`M${70 + i * 3} 56 V60`} stroke={INK} strokeWidth="1" />)}
    </>
  );
}

function Families() {
  const ay = [30, 50];
  const by = [22, 40, 58];
  return (
    <>
      {map(ay, (y) => <Log key={y} x={16} y={y} />)}
      {map(by, (y) => <Trough key={y} x={60} y={y} />)}
      {map(by, (y, k) => <Pot key={y} x={100} y={y} empty={k === 2} />)}
      {map(ay, (y, i) => link(28, y, 50, by[i], TEAL, `h${i}`))}
      {map(by, (y) => link(70, y, 92, y, CORAL, `k${y}`))}
    </>
  );
}

export function SagoLineDiagram({ stepNumber }: { stepNumber: number }) {
  return match(stepNumber)
    .with(1, () => <Rack />)
    .with(2, () => <Troughs />)
    .with(3, () => <Pots />)
    .with(4, () => <Record />)
    .with(5, () => <Mats />)
    .otherwise(() => <Families />);
}
