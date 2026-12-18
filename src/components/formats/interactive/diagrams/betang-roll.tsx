import React from "react";
import { map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";

const INK = "var(--ink-secondary)";
const GOLD = "var(--accent-gold)";
const RED = "var(--accent-primary)";
const TEAL = "var(--accent-secondary)";
const RIVER = "color-mix(in srgb, var(--accent-gold) 18%, transparent)";
const FLOOR = 48;
const DOORS = range(-3, 4);
const doorX = (d: number) => 60 + d * 14;
/** The hop order over the staircase: f(1), f(2), … = 0, 1, −1, 2, −2, 3, −3. */
const HOP = [0, 1, -1, 2, -2, 3, -3];
const turnOf = (d: number) => (d > 0 ? 2 * d : -2 * d + 1);

/** Ironwood stilts, the plank floor, the long shingle roof, and the brown river below. */
function House({ hasWalls = false }: { readonly hasWalls?: boolean }) {
  const stilts = map(range(0, 9), (k) => <path key={k} d={`M${12 + k * 12} ${FLOOR} V70`} stroke={INK} strokeWidth="1.4" />);
  const roofPath = `M4 ${hasWalls ? 26 : 30} L60 14 L116 ${hasWalls ? 26 : 30}`;
  const sideWalls = hasWalls ? <path d={`M6 26 V${FLOOR} M114 26 V${FLOOR}`} stroke={INK} strokeWidth="0.8" strokeDasharray="2 2" /> : null;
  return (
    <>
      <path d="M2 76 H118" stroke={INK} strokeWidth="1" opacity={0.5} />
      <rect x={2} y={72} width={116} height={8} fill={RIVER} stroke="none" />
      {stilts}
      <path d={`M4 ${FLOOR} H116`} stroke={INK} strokeWidth="2" />
      <path d={roofPath} stroke={INK} strokeWidth="1.6" />
      {sideWalls}
    </>
  );
}

/** One bilik door with its number; `isLit` adds the lamp above it. */
function Door({ d, isLit = false, turn }: { readonly d: number; readonly isLit?: boolean; readonly turn?: number }) {
  const x = doorX(d);
  const doorFill = d === 0 ? "color-mix(in srgb, var(--accent-primary) 25%, transparent)" : "none";
  const lamp = isLit ? <circle cx={x} cy={FLOOR - 18.5} r={1.8} fill={GOLD} stroke="none" /> : null;
  const turnLabel = turn !== undefined ? <text x={x} y={FLOOR - 22} textAnchor="middle" fontSize="4.5" fill={GOLD} stroke="none" fontWeight="bold">{turn}</text> : null;
  return (
    <g>
      <rect x={x - 4} y={FLOOR - 15} width={8} height={15} rx={1} stroke={INK} strokeWidth="1.2" fill={doorFill} />
      <text x={x} y={FLOOR + 7} textAnchor="middle" fontSize="5" fill={INK} stroke="none">{d}</text>
      {lamp}
      {turnLabel}
    </g>
  );
}

function Row({ isLit = false, hasTurns = false }: { readonly isLit?: boolean; readonly hasTurns?: boolean }) {
  const doors = map(DOORS, (d) => {
    const doorTurn = hasTurns ? turnOf(d) : undefined;
    return <Door key={d} d={d} isLit={isLit} turn={doorTurn} />;
  });
  return (
    <>
      {doors}
      <text x={6} y={FLOOR - 6} fontSize="6" fill={INK} stroke="none">…</text>
      <text x={108} y={FLOOR - 6} fontSize="6" fill={INK} stroke="none">…</text>
    </>
  );
}

/** The notched log climbing from the bank to door 0, with Tambi Ruhui seated at its head. */
function Stair() {
  const notches = map(range(1, 5), (k) => <path key={k} d={`M${60 + k * 1.2 - 2} ${FLOOR + k * 5.2} h4`} stroke={INK} strokeWidth="1" />);
  return (
    <>
      <path d={`M60 ${FLOOR} L66 74`} stroke={INK} strokeWidth="2.4" />
      {notches}
      <circle cx={52} cy={FLOOR - 9} r={2} stroke={INK} strokeWidth="1" />
      <path d={`M49 ${FLOOR} q3 -6 6 0`} stroke={RED} strokeWidth="1.4" />
    </>
  );
}

/** Tingang's hops over the staircase, in the order 0, 1, −1, 2, −2, 3, −3. */
function Hops() {
  const hopArcs = map(range(0, HOP.length - 1), (i) => {
    const a = doorX(HOP[i]);
    const b = doorX(HOP[i + 1]);
    const h = 4 + Math.abs(b - a) * 0.12;
    return <path key={i} d={`M${a} ${FLOOR - 24} Q${(a + b) / 2} ${FLOOR - 24 - h} ${b} ${FLOOR - 24}`} stroke={TEAL} strokeWidth="1" strokeDasharray="2 1.5" />;
  });
  return <>{hopArcs}</>;
}

/** Tambi Ruhui's two ropes: the hurried one with repeated knots worked loose, the clean one with one knot per family. */
function Ropes() {
  const raw = [9, 4, 9, 1, 4, 25, 16, 9];
  const fresh = [true, true, false, true, false, true, true, false];
  const clean = [9, 4, 1, 25, 16];
  const rawMarks = map(raw, (v, i) => {
    const rawMark = fresh[i] ? <circle cx={22 + i * 11.5} cy={30} r={2.4} fill={INK} stroke="none" /> : <circle cx={22 + i * 11.5} cy={32} r={2.6} stroke={RED} strokeWidth="1" />;
    const rawFill = fresh[i] ? INK : RED;
    return (
      <g key={`r${i}`}>
        {rawMark}
        <text x={22 + i * 11.5} y={41} textAnchor="middle" fontSize="5.5" fill={rawFill} stroke="none">{v}</text>
      </g>
    );
  });
  const cleanMarks = map(clean, (v, i) => (
    <g key={`c${i}`}>
      <circle cx={22 + i * 11.5} cy={60} r={2.4} fill={TEAL} stroke="none" />
      <text x={22 + i * 11.5} y={71} textAnchor="middle" fontSize="5.5" fill={TEAL} stroke="none" fontWeight="bold">{v}</text>
    </g>
  ));
  return (
    <>
      <path d="M12 76 V12 M108 76 V12 M8 12 H112" stroke={INK} strokeWidth="2" />
      <path d="M12 30 H108 M12 60 H108" stroke={INK} strokeWidth="0.8" />
      {rawMarks}
      {cleanMarks}
    </>
  );
}

export function BetangRollDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <House />)
    .with(2, () => <><House hasWalls /><Row /></>)
    .with(3, () => <><House hasWalls /><Row /><Stair /></>)
    .with(4, () => <><House hasWalls /><Row /><Stair /><Hops /></>)
    .with(5, () => <><House hasWalls /><Row isLit hasTurns /><Stair /></>)
    .otherwise(() => <Ropes />);
}
