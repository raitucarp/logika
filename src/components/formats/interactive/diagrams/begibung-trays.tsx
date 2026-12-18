import React from "react";
import { map, range, round } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";

const INK = "var(--ink-secondary)";
const GOLD = "var(--accent-gold)";
const TEAL = "var(--accent-secondary)";
const RED = "var(--accent-primary)";
const WOOD = "color-mix(in srgb, var(--accent-gold) 16%, transparent)";
const CX = 60;
const CY = 32;
const SUBS = ["₁", "₂", "₃", "₄"];

/** The four guests sit on the diagonals of the berugaq floor: t₁ front left, then round. */
const ANGLES = map([0.75, 0.25, -0.25, -0.75], (k) => k * Math.PI);
const pt = (r: number, a: number, squash = 0.62) => ({ x: round(CX + r * Math.cos(a), 2), y: round(CY + r * Math.sin(a) * squash, 2) });
const guestAt = (i: number) => pt(25, ANGLES[i]);
const plateAt = (i: number) => pt(15, ANGLES[i]);
/** Kobokan k_i: right of plate p_i as guest t_i sees it. */
const bowlAt = (i: number) => {
  const p = plateAt(i);
  const a = ANGLES[i];
  return { x: round(p.x + 6 * Math.sin(a), 2), y: round(p.y - 6 * Math.cos(a) * 0.62, 2) };
};

function Label({ x, y, v, color = INK, size = 3.4 }: { readonly x: number; readonly y: number; readonly v: string; readonly color?: string; readonly size?: number }) {
  return <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight="bold" fill={color} stroke="none">{v}</text>;
}

/** Step 1 · the berugaq floor on its legs, six posts, and the round pandan mat. */
function Berugaq() {
  const posts = map([[14, 14], [106, 14], [8, 52], [112, 52]], ([x, y]) => <path key={`${x}-${y}`} d={`M${x} ${y} V${y - 10}`} stroke={INK} strokeWidth="1.2" />);
  return (
    <>
      <path d="M14 14 H106 L112 52 H8 Z" fill={WOOD} stroke={INK} strokeWidth="1.1" />
      {posts}
      <path d="M60 14 V4 M60 52 V42 M12 52 V58 M108 52 V58" stroke={INK} strokeWidth="1.2" />
      <ellipse cx={CX} cy={CY} rx={32} ry={19} stroke={GOLD} strokeWidth="0.8" strokeDasharray="2 1.5" />
    </>
  );
}

/** Step 2 · the dulang under its tembolaq, and the guests t₁ … t₄ round it. */
function Guests() {
  const guests = map(range(4), (i) => {
    const g = guestAt(i);
    const labelX = g.x + (g.x < CX ? -6 : 6);
    return (
      <g key={i}>
        <circle cx={g.x} cy={g.y - 3} r={2.2} stroke={INK} strokeWidth="0.9" />
        <path d={`M${g.x - 3.5} ${g.y + 2} Q${g.x} ${g.y - 2} ${g.x + 3.5} ${g.y + 2}`} stroke={INK} strokeWidth="0.9" />
        <Label x={labelX} y={g.y} v={`t${SUBS[i]}`} />
      </g>
    );
  });
  return (
    <>
      <ellipse cx={CX} cy={CY} rx={8} ry={5} fill={WOOD} stroke={INK} strokeWidth="1" />
      <path d={`M${CX - 6} ${CY} L${CX} ${CY - 8} L${CX + 6} ${CY}`} stroke={RED} strokeWidth="1" />
      {guests}
    </>
  );
}

/** Step 3 · plates p_i before the guests, tied by teal cords: f(t_i) = p_i. */
function Plates() {
  const plates = map(range(4), (i) => {
    const g = guestAt(i);
    const p = plateAt(i);
    return (
      <g key={i}>
        <path d={`M${g.x} ${g.y} L${p.x} ${p.y}`} stroke={TEAL} strokeWidth="0.8" />
        <ellipse cx={p.x} cy={p.y} rx={3} ry={1.7} fill="var(--bg-surface)" stroke={INK} strokeWidth="0.8" />
      </g>
    );
  });
  return <>{plates}</>;
}

/** Step 4 · kobokan k_i right of each plate, tied by gold cords: g(p_i) = k_i. */
function Bowls({ hasCards = false }: { readonly hasCards?: boolean }) {
  const bowls = map(range(4), (i) => {
    const p = plateAt(i);
    const b = bowlAt(i);
    const cardSlip = hasCards ? <rect x={b.x - 4.5} y={b.y - 7.4} width={9} height={4.2} rx={0.6} fill="var(--bg-surface)" stroke={TEAL} strokeWidth="0.6" /> : null;
    const cardLabel = hasCards ? <Label x={b.x} y={b.y - 4.3} v={`t${SUBS[i]}`} color={TEAL} size={2.8} /> : null;
    return (
      <g key={i}>
        <path d={`M${p.x} ${p.y} L${b.x} ${b.y}`} stroke={GOLD} strokeWidth="0.8" />
        <circle cx={b.x} cy={b.y} r={1.6} fill={TEAL} fillOpacity={0.35} stroke={INK} strokeWidth="0.7" />
        {cardSlip}
        {cardLabel}
      </g>
    );
  });
  return <>{bowls}</>;
}

/** Step 6 · the endless lane: places 0, 1, 2, …, guests on the even ones, small dulang on the odd, fading off. */
function Lane() {
  const laneTrays = map(range(10), (n) => {
    const trayOpacity = n < 7 ? 1 : 0.4;
    const trayFill = n % 2 === 0 ? WOOD : "none";
    const evenMark = n % 2 === 0 ? <circle cx={13.5 + n * 9.5} cy={63} r={1.8} stroke={GOLD} strokeWidth="0.8" /> : null;
    const oddMark = n % 2 !== 0 ? <path d={`M${11.5 + n * 9.5} 69 L${13.5 + n * 9.5} 67 L${15.5 + n * 9.5} 69`} stroke={RED} strokeWidth="0.7" /> : null;
    return (
      <g key={n} opacity={trayOpacity}>
        <rect x={10 + n * 9.5} y={66} width={7} height={5} rx={0.8} fill={trayFill} stroke={INK} strokeWidth="0.7" />
        <Label x={13.5 + n * 9.5} y={78} v={String(n)} size={3.2} />
        {evenMark}
        {oddMark}
      </g>
    );
  });
  return (
    <>
      {laneTrays}
      <Label x={110} y={70} v="…" />
    </>
  );
}

export function BegibungTraysDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <Berugaq />)
    .with(2, () => <><Berugaq /><Guests /></>)
    .with(3, () => <><Berugaq /><Guests /><Plates /></>)
    .with(4, () => <><Berugaq /><Guests /><Plates /><Bowls /></>)
    .with(5, () => <><Berugaq /><Guests /><Plates /><Bowls hasCards /></>)
    .otherwise(() => <><Berugaq /><Guests /><Plates /><Bowls hasCards /><Lane /></>);
}
