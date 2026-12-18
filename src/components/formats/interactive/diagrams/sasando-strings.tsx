import React from "react";
import { map, range, round } from "lodash-es";
import { match } from "ts-pattern";
import { decimalsOf, term } from "@/components/formats/labs/cau-seq";
import { bisect } from "@/components/formats/labs/cau-bisect";
import { toNum } from "@/components/formats/labs/cau-rat";
import type { DiagramStepProps } from "./diagram-step";

const INK = "var(--ink-secondary)";
const GOLD = "var(--accent-gold)";
const TEAL = "var(--accent-secondary)";
const RED = "var(--accent-primary)";
const WOOD = "color-mix(in srgb, var(--accent-gold) 18%, transparent)";
const AMBER = "color-mix(in srgb, var(--accent-gold) 70%, var(--accent-primary))";
const TUNINGS = 6;
/** A tuning v between 1 and 2 drawn as a height: 1 at y = 72, 2 at y = 16. */
const yOf = (v: number) => round(72 - (v - 1) * 56, 2);
const xOf = (n: number) => 28 + n * 6;
const BELOW = map(range(TUNINGS), (n) => toNum(decimalsOf(n)));
const ABOVE = map(range(TUNINGS), (n) => toNum(term({ kind: "decimalsAbove" }, n)));
const LAST = bisect({ id: "", label: "", kind: "squareBelow", value: { p: 2, q: 1 }, top: { p: 2, q: 1 }, bottom: { p: 1, q: 1 }, setTex: "", lubTag: "", note: "" }, 4)[4];

function Label({ x, y, v, color = INK, size = 4 }: { readonly x: number; readonly y: number; readonly v: string; readonly color?: string; readonly size?: number }) {
  return <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight="bold" fill={color} stroke="none">{v}</text>;
}

/** Step 1 · the bamboo tube on its stand, with the row of pegs at the top. */
function Tube() {
  const tubeNotches = map([30, 54], (y) => <path key={y} d={`M10 ${y} H19`} stroke={INK} strokeWidth="0.6" />);
  const tuningPegs = map(range(TUNINGS), (n) => <circle key={n} cx={xOf(n)} cy={10} r={1.4} fill={INK} />);
  return (
    <>
      <rect x={10} y={8} width={9} height={68} rx={2} fill={WOOD} stroke={INK} strokeWidth="1" />
      {tubeNotches}
      <path d="M6 80 H23 L21 76 H8 Z" fill={INK} fillOpacity="0.4" stroke={INK} strokeWidth="0.6" />
      {tuningPegs}
    </>
  );
}

/** Step 2 · one string per turn n, Bapa Lodo's bridge on each at 1; 1,4; 1,41; … */
function Strings() {
  const strings = map(range(TUNINGS), (n) => (
    <g key={n}>
      <path d={`M${xOf(n)} 11 V76`} stroke={INK} strokeWidth="0.4" />
      <rect x={xOf(n) - 1.6} y={yOf(BELOW[n]) - 1} width={3.2} height={2} fill={AMBER} />
      <Label x={xOf(n)} y={81} v={String(n)} size={3.4} />
    </g>
  ));
  return <>{strings}</>;
}

/** Step 3 · the ε band of height 1/10 that holds every bridge after turn ℓ = 0. */
function Ring() {
  return (
    <>
      <rect x={xOf(1) - 3} y={yOf(1.5)} width={xOf(TUNINGS - 1) - xOf(1) + 6} height={yOf(1.4) - yOf(1.5)} fill={GOLD} fillOpacity="0.3" stroke={GOLD} strokeWidth="0.8" strokeDasharray="2 1" />
      <path d={`M${xOf(0) + 3} 14 V78`} stroke={GOLD} strokeWidth="0.6" strokeDasharray="1.5 1" />
      <Label x={xOf(0) + 3} y={13} v="ℓ" color={GOLD} size={4} />
    </>
  );
}

/** Step 4 · Ita's bridges from above, and the rack of her lead 1/10ⁿ shrinking towards 0. */
function Above() {
  const aboveMarks = map(range(TUNINGS), (n) => <rect key={n} x={xOf(n) + 0.4} y={yOf(ABOVE[n]) - 1} width={3} height={2} fill={TEAL} />);
  const gapBars = map(range(TUNINGS), (n) => {
    const h = Math.max(0.4, (ABOVE[n] - BELOW[n]) * 40);
    return <rect key={n} x={66 + n * 5} y={round(72 - h, 2)} width={3} height={round(h, 2)} fill={RED} />;
  });
  return (
    <>
      {aboveMarks}
      <path d="M64 72 H96" stroke={INK} strokeWidth="0.8" />
      {gapBars}
    </>
  );
}

/** Step 5 · the lontar fan round tube and strings: one class [f] = [k] = [g]. */
function Resonator() {
  return (
    <>
      <path d="M6 70 C2 30 12 6 34 6 C58 6 66 30 62 70" stroke={GOLD} strokeWidth="1.2" strokeDasharray="3 1.5" />
      <Label x={34} y={4} v="[f] = [k] = [g]" color={GOLD} size={3.6} />
    </>
  );
}

/** Step 6 · Ita's halving rail: teal from above, amber from below, √2 between them. */
function Halving() {
  const x = 108;
  const rulerTicks = map(range(0, 11), (i) => <path key={i} d={`M${x - 1.5} ${yOf(1 + i / 10)} H${x}`} stroke={INK} strokeWidth="0.4" />);
  return (
    <>
      <path d={`M${x} ${yOf(2.05)} V${yOf(0.95)}`} stroke={INK} strokeWidth="1.2" />
      {rulerTicks}
      <path d={`M${x + 1} ${yOf(toNum(LAST.f))} l4 -2 v4 Z`} fill={TEAL} />
      <path d={`M${x + 1} ${yOf(toNum(LAST.g))} l4 -2 v4 Z`} fill={AMBER} />
      <circle cx={x} cy={yOf(Math.SQRT2)} r={1.2} fill={GOLD} />
      <Label x={x - 6} y={yOf(Math.SQRT2) + 1.4} v="√2" color={GOLD} size={3.6} />
      <Label x={x} y={yOf(2.05) - 2} v="2" size={3.4} />
      <Label x={x} y={yOf(0.95) + 5} v="1" size={3.4} />
    </>
  );
}

export function SasandoStringsDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <Tube />)
    .with(2, () => <><Tube /><Strings /></>)
    .with(3, () => <><Tube /><Strings /><Ring /></>)
    .with(4, () => <><Tube /><Strings /><Ring /><Above /></>)
    .with(5, () => <><Tube /><Strings /><Ring /><Above /><Resonator /></>)
    .otherwise(() => <><Tube /><Strings /><Ring /><Above /><Resonator /><Halving /></>);
}
