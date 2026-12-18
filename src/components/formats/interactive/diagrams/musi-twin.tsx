import React from "react";
import { map, range, times } from "lodash-es";
import { match } from "ts-pattern";
import { CARGO, ZERO_POSTS } from "@/components/assembly3d/sculpt-musi-example";
import type { DiagramStepProps } from "./diagram-step";

const INK = "var(--ink-secondary)";
const GOLD = "var(--accent-gold)";
const RED = "var(--accent-primary)";
const TEAL = "var(--accent-secondary)";
const WATER = "color-mix(in srgb, var(--accent-secondary) 18%, transparent)";
const WOOD = "color-mix(in srgb, var(--accent-gold) 22%, transparent)";
/** The river's surface and the decks riding two units deep on it. */
const SURFACE = 54;
const DECK = 52;
const RAFTS = { ulu: 48, ilir: 84 };
/** Where the crates stand on a deck: two side by side, one on top. */
const CRATES = [{ dx: 7, up: 0 }, { dx: 10.2, up: 0 }, { dx: 8.6, up: 3 }];

function Txt({ x, y, v, color = INK, size = 3.8 }: { readonly x: number; readonly y: number; readonly v: string; readonly color?: string; readonly size?: number }) {
  return <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight="bold" fill={color} stroke="none">{v}</text>;
}

/** The river with the Ampera bridge behind it (always drawn). */
function River() {
  return (
    <>
      <path d="M2 22 H118 M30 22 V6 M90 22 V6 M26 8 H34 M86 8 H94" stroke={RED} strokeWidth="1" opacity={0.45} />
      <rect x={30} y={SURFACE} width={90} height={30} fill={WATER} stroke="none" />
      <path d={`M30 ${SURFACE} H120`} stroke={TEAL} strokeWidth="0.8" />
    </>
  );
}

/** Step 1 · the coffee stall on the left bank: raised floor, lean-to roof, table, three people. */
function Kedai() {
  const kedaiDots = map([[8, 39], [16, 37], [24, 39]], ([x, y], i) => <circle key={i} cx={x} cy={y} r={1.8} fill={[INK, TEAL, RED][i]} stroke="none" />);
  return (
    <>
      <path d="M0 58 H30 V84 H0 Z" fill={WOOD} stroke="none" />
      <path d="M3 46 H27 M5 46 V58 M25 46 V58 M4 30 L27 36 M5 31 V46" stroke={INK} strokeWidth="1" />
      <path d="M12 41 H20 M13 41 V46 M19 41 V46" stroke={INK} strokeWidth="0.8" />
      {kedaiDots}
    </>
  );
}

/** Steps 2 and 3 · a raft house: bamboo circles (Ulu) or squared timber logs (Ilir) under the deck, a house with its roof. */
function Raft({ x, who }: { readonly x: number; readonly who: "ulu" | "ilir" }) {
  const base = who === "ulu"
    ? times(5, (i) => <circle key={i} cx={x - 10 + i * 5} cy={DECK + 2.2} r={2.2} fill={WOOD} stroke={INK} strokeWidth="0.4" />)
    : times(5, (i) => <rect key={i} x={x - 11.5 + i * 4.8} y={DECK + 0.4} width={4} height={4} rx={0.5} fill={WOOD} stroke={INK} strokeWidth="0.4" />);
  const raftFill = who === "ulu" ? RED : TEAL;
  return (
    <>
      {base}
      <path d={`M${x - 13} ${DECK} H${x + 13}`} stroke={INK} strokeWidth="1.4" />
      <rect x={x - 6} y={DECK - 9} width={12} height={9} fill="var(--bg-surface)" stroke={INK} strokeWidth="0.6" />
      <path d={`M${x - 8} ${DECK - 9} L${x} ${DECK - 14} L${x + 8} ${DECK - 9} Z`} fill={raftFill} stroke="none" />
    </>
  );
}

/** Step 4 · three crates and one float on each raft. */
function Cargo() {
  const cargoes = map([RAFTS.ulu, RAFTS.ilir], (x) => {
    const crates = times(CARGO.crates, (k) => <rect key={k} x={x + CRATES[k % 3].dx} y={DECK - 3 - CRATES[k % 3].up} width={3} height={3} fill={GOLD} stroke={INK} strokeWidth="0.3" />);
    const floats = times(CARGO.floats, (k) => <rect key={`f${k}`} x={x - 16 - k * 3} y={SURFACE - 2} width={2.6} height={3.4} rx={0.6} fill={GOLD} stroke="none" />);
    return (
      <g key={x}>
        {crates}
        {floats}
      </g>
    );
  });
  return <>{cargoes}</>;
}

/** Step 5 · the gauge post between the rafts, a mark per unit, and the gold rope across both decks. */
function Gauge() {
  const x = (RAFTS.ulu + RAFTS.ilir) / 2;
  const gaugeTicks = map(range(-1, 4), (k) => <path key={k} d={`M${x - 1.5} ${SURFACE - k * 2} H${x + 1.5}`} stroke={INK} strokeWidth="0.4" />);
  return (
    <>
      <path d={`M${x} ${SURFACE + 6} V${DECK - 12}`} stroke={INK} strokeWidth="1.2" />
      {gaugeTicks}
      <path d={`M${RAFTS.ulu - 14} ${DECK - 0.8} H${RAFTS.ilir + 14}`} stroke={GOLD} strokeWidth="0.8" strokeDasharray="2 1.4" />
      <Txt x={x} y={DECK - 13.5} v={String(CARGO.crates - CARGO.floats)} color={GOLD} />
    </>
  );
}

/** Step 6 · three mooring posts for 0, 0ℤ, 0ℚ, with one band for each brace. */
function Posts() {
  const zeroPosts = map(ZERO_POSTS, (p, i) => {
    const x = 100 + i * 8;
    const top = 74 - p.depth * 2.2 - 6;
    const depthNotches = times(p.depth, (k) => <path key={k} d={`M${x - 1.4} ${79 - k * 2.2} H${x + 1.4}`} stroke={GOLD} strokeWidth="0.9" />);
    return (
      <g key={p.text}>
        <path d={`M${x} 82 V${top}`} stroke={INK} strokeWidth="1.6" />
        {depthNotches}
        <Txt x={x} y={top - 1.5} v={p.text} size={3.6} />
      </g>
    );
  });
  return <>{zeroPosts}</>;
}

export function MusiTwinDiagram({ stepNumber }: DiagramStepProps) {
  const all = [<Kedai key="k" />, <Raft key="u" x={RAFTS.ulu} who="ulu" />, <Raft key="i" x={RAFTS.ilir} who="ilir" />, <Cargo key="c" />, <Gauge key="g" />, <Posts key="p" />];
  const shown = match(stepNumber)
    .with(1, 2, 3, 4, 5, (n) => all.slice(0, n))
    .otherwise(() => all);
  return <><River />{shown}</>;
}
