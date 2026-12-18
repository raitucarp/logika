import React from "react";
import { map, round, sortedLastIndex } from "lodash-es";
import { match } from "ts-pattern";
import { SQRT_LADDER_TEXT } from "@/components/assembly3d/sculpt-sandeq-example";
import type { DiagramStepProps } from "./diagram-step";

const INK = "var(--ink-secondary)";
const GOLD = "var(--accent-gold)";
const GREEN = "var(--accent-secondary)";
const RED = "var(--accent-primary)";
const WOOD = "color-mix(in srgb, var(--accent-gold) 22%, transparent)";
const MAST_X = 66;
/** Height of rung k of the rope ladder on the mast. */
const rungY = (k: number) => round(41 - k * 5.6, 2);
/** Flag i of the row in front of the boat, grouped as on Indah's list: 1–8, 9–11, 12, 13. */
const flagX = (i: number) => round(10 + i * 7 + sortedLastIndex([8, 11, 12], i) * 3, 2);

function Txt({ x, y, v, color = INK, size = 3.4, anchor = "start" }: { readonly x: number; readonly y: number; readonly v: string; readonly color?: string; readonly size?: number; readonly anchor?: "start" | "middle" }) {
  return <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight="bold" fill={color} stroke="none">{v}</text>;
}

/** Step 1 · the sand and three sawhorse trestles. */
function Trestles() {
  const trestles = map([32, 60, 88], (x) => (
    <g key={x}>
      <path d={`M${x - 4} 52 H${x + 4}`} stroke={INK} strokeWidth="1.4" />
      <path d={`M${x - 2} 52 L${x - 5} 66 M${x + 2} 52 L${x + 5} 66`} stroke={INK} strokeWidth="0.8" />
    </g>
  ));
  return (
    <>
      <path d="M2 66 H118" stroke={INK} strokeWidth="0.8" />
      {trestles}
    </>
  );
}

/** Step 2 · the slender hull, its bow raised to the right, the waterline band drawn under the sheer. */
function Hull() {
  return (
    <>
      <path d="M8 38 Q32 54 60 53 Q90 54 113 36 L111 34 Q60 45 9 36 Z" fill={WOOD} stroke={INK} strokeWidth="0.8" />
      <path d="M16 44 Q60 52 104 43" stroke={RED} strokeWidth="0.9" />
    </>
  );
}

/** Step 3 · an outrigger float in front of the hull, tied by two curved booms. */
function Outriggers() {
  const spars = map([40, 80], (x) => <path key={x} d={`M${x} 44 Q${x} 56 ${x + 3} 60`} stroke={INK} strokeWidth="0.8" />);
  return (
    <>
      <path d="M22 60 H98" stroke={GOLD} strokeWidth="1.6" strokeLinecap="round" />
      {spars}
    </>
  );
}

/** Step 4 · the mast with its stays and the sail furled along the boom. */
function Mast() {
  return (
    <>
      <path d={`M${MAST_X} 44 V5`} stroke={INK} strokeWidth="1.2" />
      <path d={`M${MAST_X} 7 L${MAST_X + 10} 44 M${MAST_X} 7 L${MAST_X - 12} 43`} stroke={INK} strokeWidth="0.35" />
      <path d={`M${MAST_X} 40 L${MAST_X - 34} 34`} stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
    </>
  );
}

/** Step 5 · the thirteen flags of the checklist in a row in front of the boat: ℚ passes all but completeness. */
function Flags() {
  const flags = map(Array.from({ length: 13 }), (_, i) => {
    const x = flagX(i);
    const top = [74, 71.5, 69][i % 3];
    const flagFill = i === 12 ? RED : GREEN;
    return (
      <g key={i}>
        <path d={`M${x} 82 V${top}`} stroke={INK} strokeWidth="0.5" />
        <path d={`M${x} ${top} L${x + 4.5} ${top + 1.5} L${x} ${top + 3} Z`} fill={flagFill} stroke="none" />
      </g>
    );
  });
  return <>{flags}</>;
}

/** Step 6 · the rope ladder towards √2: a rung for each member 1, 4/3, 7/5, …, and the top (√2) never reached. */
function Ladder() {
  const rungs = map(SQRT_LADDER_TEXT, (text, k) => (
    <g key={k}>
      <path d={`M${MAST_X - 2.2} ${rungY(k)} H${MAST_X + 2.2}`} stroke={GOLD} strokeWidth="0.7" />
      <Txt x={MAST_X + 4} y={rungY(k) + 1.2} v={text} size={3.2} />
    </g>
  ));
  return (
    <>
      <path d={`M${MAST_X - 2.4} 43 L${MAST_X - 1} ${rungY(5) - 1} M${MAST_X + 2.4} 43 L${MAST_X + 1} ${rungY(5) - 1}`} stroke={GOLD} strokeWidth="0.4" />
      {rungs}
      <circle cx={MAST_X} cy={3.2} r={1.6} fill="none" stroke={GOLD} strokeWidth="0.6" strokeDasharray="1 0.8" />
      <Txt x={MAST_X + 4} y={4.4} v="√2" color={GOLD} size={3.4} />
    </>
  );
}

export function SandeqHullDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <Trestles />)
    .with(2, () => <><Trestles /><Hull /></>)
    .with(3, () => <><Trestles /><Hull /><Outriggers /></>)
    .with(4, () => <><Trestles /><Hull /><Outriggers /><Mast /></>)
    .with(5, () => <><Trestles /><Hull /><Outriggers /><Mast /><Flags /></>)
    .otherwise(() => <><Trestles /><Hull /><Outriggers /><Mast /><Flags /><Ladder /></>);
}
