import React from "react";
import { filter, map, round } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import {
  EMPTY_TERNATE, EMPTY_TIDORE, TERNATE_BERTHS, TIDORE_BERTHS, ade, hamid, writeNum,
} from "@/components/assembly3d/sculpt-korakora-example";

const INK = "var(--ink-secondary)";
const GOLD = "var(--accent-gold)";
const RED = "var(--accent-primary)";
const TEAL = "var(--accent-secondary)";
const SAND = "color-mix(in srgb, var(--accent-gold) 18%, transparent)";
const SEA = "color-mix(in srgb, var(--accent-secondary) 10%, transparent)";
/** Shore edges, pier tips, and the y of the i-th berth (0-based, top to bottom). */
const LEFT = 24;
const RIGHT = 96;
const PIER = 7;
const by = (i: number) => 16 + i * 10.4;
const ternateY = (n: number) => by(n - 1);
const tidoreY = (z: number) => by(z + 2);

function Num({ x, y, v, color = INK, size = 4 }: { readonly x: number; readonly y: number; readonly v: string; readonly color?: string; readonly size?: number }) {
  return <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight="bold" fill={color} stroke="none">{v}</text>;
}

/** A shore with its volcano and numbered piers: Ternate (berths 1 … 6) on the left, Tidore (−2 … 3) on the right. */
function Shore({ side }: { readonly side: "ternate" | "tidore" }) {
  const isLeft = side === "ternate";
  const edge = isLeft ? LEFT : RIGHT;
  const out = isLeft ? 2 : 118;
  const peak = isLeft ? 11 : 109;
  const berths = isLeft ? map(TERNATE_BERTHS, (n) => ({ v: n, y: ternateY(n) })) : map(TIDORE_BERTHS, (z) => ({ v: z, y: tidoreY(z) }));
  const piers = map(berths, ({ v, y }) => {
    const pierPath = `M${edge} ${y} H${isLeft ? edge + PIER : edge - PIER}`;
    const labelX = isLeft ? edge - 6 : edge + 6;
    return (
      <g key={v}>
        <path d={pierPath} stroke={INK} strokeWidth="1.6" />
        <Num x={labelX} y={y + 1.4} v={writeNum(v)} />
      </g>
    );
  });
  return (
    <>
      <rect x={Math.min(edge, out)} y={4} width={Math.abs(edge - out)} height={76} rx={2} fill={SAND} stroke={INK} strokeWidth="0.6" />
      <path d={`M${peak - 7} 10 L${peak} 2 L${peak + 7} 10 Z`} fill={SAND} stroke={INK} strokeWidth="0.7" />
      {piers}
    </>
  );
}

/** A kora-kora seen from above at a pier tip, with its home number. */
function Boat({ x, y, n, color }: { readonly x: number; readonly y: number; readonly n: number; readonly color: string }) {
  return (
    <g>
      <ellipse cx={x} cy={y} rx={5.5} ry={2.2} fill={color} stroke="none" />
      <Num x={x} y={y + 1.3} v={writeNum(n)} color="var(--bg-elevated)" size={3.2} />
    </g>
  );
}

/** Step 3 · Ternate's boats under f(n) = n: 1, 2, 3 to Tidore's berths shown, 4, 5, 6 on past the "…". */
function ForthFleet() {
  const forthRoutes = map(TERNATE_BERTHS, (n) => {
    const to = hamid(n) <= 3 ? tidoreY(hamid(n)) : 80;
    return <path key={`f${n}`} d={`M${LEFT + PIER} ${ternateY(n)} L${RIGHT - PIER - 6} ${round(to, 2)}`} stroke={RED} strokeWidth="0.5" strokeDasharray="1.2 1" />;
  });
  const landedForth = map(filter(TERNATE_BERTHS, (n) => hamid(n) <= 3), (n) => <Boat key={n} x={RIGHT - PIER - 6} y={tidoreY(hamid(n))} n={n} color={RED} />);
  return (
    <>
      {forthRoutes}
      {landedForth}
      <Num x={RIGHT - PIER - 6} y={82} v="…" color={RED} />
    </>
  );
}

/** Step 4 · Tidore's boats under g: to Ternate's berths 2 … 6; boat −2 goes on to berth 7, past the "…". */
function BackFleet() {
  const backRoutes = map(TIDORE_BERTHS, (z) => {
    const to = ade(z) <= 6 ? ternateY(ade(z)) : 80;
    return <path key={`g${z}`} d={`M${RIGHT - PIER} ${tidoreY(z)} L${LEFT + PIER + 6} ${round(to, 2)}`} stroke={TEAL} strokeWidth="0.5" strokeDasharray="1.2 1" />;
  });
  const landedBack = map(filter(TIDORE_BERTHS, (z) => ade(z) <= 6), (z) => <Boat key={z} x={LEFT + PIER + 6} y={ternateY(ade(z))} n={z} color={TEAL} />);
  return (
    <>
      {backRoutes}
      {landedBack}
      <Num x={LEFT + PIER + 6} y={82} v="…" color={TEAL} />
    </>
  );
}

/** Step 5 · buoys on the berths no boat takes: Ternate 1, Tidore −2, −1, 0. */
function Buoys() {
  const ternateBuoys = map(EMPTY_TERNATE, (n) => <circle key={`t${n}`} cx={LEFT + PIER + 6} cy={ternateY(n)} r={2.2} fill={RED} stroke="none" />);
  const tidoreBuoys = map(EMPTY_TIDORE, (z) => <circle key={`d${z}`} cx={RIGHT - PIER - 6} cy={tidoreY(z)} r={2.2} fill={RED} stroke="none" />);
  return (
    <>
      {ternateBuoys}
      {tidoreBuoys}
    </>
  );
}

/** Step 6 · Om Yusuf's star over the strait, with ℤ⁺ ≈ ℤ. */
function Star() {
  return (
    <>
      <path d="M60 3 L62 8 L67 8.5 L63 11.5 L64.5 16.5 L60 13.5 L55.5 16.5 L57 11.5 L53 8.5 L58 8 Z" fill={GOLD} stroke="none" />
      <rect x={47} y={18} width={26} height={8} rx={2} fill="var(--bg-elevated)" stroke={GOLD} strokeWidth="0.7" />
      <Num x={60} y={23.6} v="ℤ⁺ ≈ ℤ" color={GOLD} size={4.4} />
    </>
  );
}

function Strait() {
  return (
    <>
      <rect x={LEFT} y={4} width={RIGHT - LEFT} height={76} fill={SEA} stroke="none" />
      <Shore side="ternate" />
    </>
  );
}

export function KorakoraStraitDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <Strait />)
    .with(2, () => <><Strait /><Shore side="tidore" /></>)
    .with(3, () => <><Strait /><Shore side="tidore" /><ForthFleet /></>)
    .with(4, () => <><Strait /><Shore side="tidore" /><ForthFleet /><BackFleet /></>)
    .with(5, () => <><Strait /><Shore side="tidore" /><ForthFleet /><BackFleet /><Buoys /></>)
    .otherwise(() => <><Strait /><Shore side="tidore" /><ForthFleet /><BackFleet /><Buoys /><Star /></>);
}
