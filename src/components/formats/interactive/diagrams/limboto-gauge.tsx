import React from "react";
import { map, range, round } from "lodash-es";
import { match } from "ts-pattern";
import { fracText, frac } from "@/components/formats/labs/cut-frac";
import type { DiagramStepProps } from "./diagram-step";

const INK = "var(--ink-secondary)";
const GOLD = "var(--accent-gold)";
const TEAL = "var(--accent-secondary)";
const RED = "var(--accent-primary)";
const WATER = "color-mix(in srgb, var(--accent-secondary) 22%, transparent)";
/** The post stands at X; the value v sits at height Y(v) (tanda nol at Y(0), the lake's dry-season level). */
const X = 60;
const Y = (v: number) => round(70 - (v + 1) * 16, 2);

function Label({ x, y, v, color = INK, anchor = "middle" }: { readonly x: number; readonly y: number; readonly v: string; readonly color?: string; readonly anchor?: "start" | "middle" | "end" }) {
  return <text x={x} y={y} textAnchor={anchor} fontSize={4} fontWeight="bold" fill={color} stroke="none">{v}</text>;
}

/** Step 1 · the post, a notch every quarter, plates at the whole numbers, and the lake at tanda nol. */
function Post() {
  const gaugeTicks = map(range(-4, 11), (k) => {
    const tickPath = `M${X - 2.5} ${Y(k / 4)} h${k % 2 === 0 ? 4 : 2.2}`;
    const tickWidth = k % 2 === 0 ? 0.6 : 0.35;
    return <path key={k} d={tickPath} stroke={INK} strokeWidth={tickWidth} />;
  });
  const gaugeLabels = map([-1, 0, 1, 2], (v) => <Label key={v} x={X - 5} y={Y(v) + 1.4} v={fracText(frac(v))} anchor="end" />);
  return (
    <>
      <path d={`M4 ${Y(0)} H116`} stroke={TEAL} strokeWidth="0.6" strokeDasharray="2 1.5" />
      <rect x={X - 2.5} y={Y(2.5) - 2} width={5} height={Y(-1) - Y(2.5) + 6} fill="none" stroke={INK} strokeWidth="0.9" />
      {gaugeTicks}
      {gaugeLabels}
    </>
  );
}

/** Step 2 · the great flood up to √2, every covered notch glowing. */
function Flood() {
  const top = Y(Math.SQRT2);
  const floodTicks = map(range(-4, 6), (k) => {
    const tickPath = `M${X - 2.5} ${Y(k / 4)} h${k % 2 === 0 ? 4 : 2.2}`;
    return <path key={k} d={tickPath} stroke={TEAL} strokeWidth="0.8" />;
  });
  return (
    <>
      <rect x={X - 9} y={top} width={18} height={Y(0) - top} fill={WATER} stroke="none" />
      <path d={`M${X - 9} ${top} q2.25 -1 4.5 0 t4.5 0 t4.5 0 t4.5 0`} stroke={TEAL} strokeWidth="0.9" />
      {floodTicks}
      <Label x={X - 12} y={top + 1.4} v="√2" color={TEAL} anchor="end" />
    </>
  );
}

/** Step 3 · Om Ilyas's ribbons at 3/4 and 4/3 under the great flood. */
function Ribbons() {
  const ribbons = map([[3, 4, 44], [4, 3, 28]] as const, ([p, q, ly]) => (
    <g key={`${p}/${q}`}>
      <path d={`M${X - 3} ${Y(p / q)} h6 L${X + 12} ${ly} h2`} stroke={GOLD} strokeWidth="0.9" />
      <Label x={X + 15} y={ly + 1.4} v={fracText(frac(p, q))} color={GOLD} anchor="start" />
    </g>
  ));
  return <>{ribbons}</>;
}

/** Step 4 · the stilt house whose floor stands at tanda 2, a rope from its floor to the post. */
function House() {
  const f = Y(2);
  const stilts = map([14, 24, 34], (x) => <path key={x} d={`M${x} ${f} V80`} stroke={INK} strokeWidth="0.7" />);
  return (
    <>
      {stilts}
      <rect x={12} y={f - 9} width={24} height={9} fill="color-mix(in srgb, var(--accent-gold) 18%, transparent)" stroke={INK} strokeWidth="0.8" />
      <path d={`M10 ${f - 9} L24 ${f - 16} L38 ${f - 9}`} stroke={INK} strokeWidth="0.9" />
      <path d={`M36 ${f} H${X - 3}`} stroke={RED} strokeWidth="0.7" strokeDasharray="1.6 1.2" />
    </>
  );
}

/** Step 5 · Arfan's keramba and its adding pole: 1/2 in teal, then 1/3 more in gold, ending at 5/6. */
function Keramba() {
  const px = 100;
  const cages = map([88, 97, 106], (x) => <rect key={x} x={x - 2} y={Y(0) + 1.4} width={4} height={6} fill="none" stroke={INK} strokeWidth="0.35" strokeDasharray="0.8 0.6" />);
  return (
    <>
      <rect x={86} y={Y(0) - 1} width={22} height={2.4} fill={GOLD} fillOpacity="0.5" stroke={INK} strokeWidth="0.5" />
      {cages}
      <path d={`M${px} ${Y(0)} V${Y(1 / 2)}`} stroke={TEAL} strokeWidth="2" />
      <path d={`M${px} ${Y(1 / 2)} V${Y(5 / 6)}`} stroke={GOLD} strokeWidth="2" />
      <Label x={px + 3} y={Y(1 / 2) + 1.4} v={fracText(frac(1, 2))} color={TEAL} anchor="start" />
      <Label x={px + 3} y={Y(5 / 6) + 1.4} v={fracText(frac(5, 6))} color={GOLD} anchor="start" />
    </>
  );
}

/** Step 6 · the mirror at tanda nol turns the level 1/2 into −1/2. */
function Mirror() {
  return (
    <>
      <path d={`M${X + 4} ${Y(0) + 3} L${X + 8} ${Y(0) - 3}`} stroke={INK} strokeWidth="1.4" />
      <path d={`M${X - 3} ${Y(-1 / 2)} h6 L${X + 12} ${Y(-1 / 2) + 4} h2`} stroke={RED} strokeWidth="0.9" />
      <Label x={X + 15} y={Y(-1 / 2) + 5.4} v={fracText(frac(-1, 2))} color={RED} anchor="start" />
    </>
  );
}

export function LimbotoGaugeDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <Post />)
    .with(2, () => <><Post /><Flood /></>)
    .with(3, () => <><Post /><Flood /><Ribbons /></>)
    .with(4, () => <><Post /><Flood /><Ribbons /><House /></>)
    .with(5, () => <><Post /><Flood /><Ribbons /><House /><Keramba /></>)
    .otherwise(() => <><Post /><Flood /><Ribbons /><House /><Keramba /><Mirror /></>);
}
