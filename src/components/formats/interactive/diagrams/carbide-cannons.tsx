import React from "react";
import { flatMap, map, range, round } from "lodash-es";
import { match } from "ts-pattern";
import { RUNNING_LIST, diagonalBits, patternOf } from "@/components/formats/labs/red-math";

const INK = "var(--ink-secondary)";
const GOLD = "var(--accent-gold)";
const RED = "var(--accent-primary)";
const TEAL = "var(--accent-secondary)";
const WOOD = "color-mix(in srgb, var(--accent-gold) 16%, transparent)";
const COUNT = 6;
/** The set played on the cannons in steps 3 and 4: the even numbers, pattern 010101…. */
const EVENS = patternOf({ kind: "evens" }, COUNT);
const ROWS = map(RUNNING_LIST, (r) => patternOf(r, COUNT));
const DIAG = diagonalBits(RUNNING_LIST);

const cannonX = (i: number) => 14 + i * 16;
const cellX = (c: number) => round(79 + c * 5.4, 2);
const cellY = (r: number) => round(6 + r * 3.7 + (r === COUNT ? 1.2 : 0), 2);

function Num({ x, y, v, color = INK, size = 4.4 }: { x: number; y: number; v: number | string; color?: string; size?: number }) {
  return <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight="bold" fill={color} stroke="none">{v}</text>;
}

/** The near-bank deck with six cradles, the Kapuas, and the far bank with its houses. */
function Bank() {
  return (
    <>
      <path d="M2 36 H118 M2 58 H118" stroke={INK} strokeWidth="0.8" opacity={0.6} />
      {map(range(3), (i) => <path key={i} d={`M${8 + i * 22} ${42 + i * 5} q4 -2 8 0 t8 0`} stroke={TEAL} strokeWidth="0.7" opacity={0.7} />)}
      {map(range(4), (i) => <path key={`h${i}`} d={`M${6 + i * 14} 33 V26 L${11 + i * 14} 22 L${16 + i * 14} 26 V33`} stroke={INK} strokeWidth="0.8" />)}
      <rect x={4} y={66} width={104} height={5} rx={1} fill={WOOD} stroke={INK} strokeWidth="1.1" />
      {map(range(COUNT), (i) => <path key={`c${i}`} d={`M${cannonX(i) - 3} 66 L${cannonX(i)} 61 L${cannonX(i) + 3} 66`} stroke={INK} strokeWidth="0.9" />)}
    </>
  );
}

/** Six numbered log cannons, pointing up over the river; `ribbons` ties a ribbon on each member of Z. */
function Cannons({ ribbons = false }: { ribbons?: boolean }) {
  return (
    <>
      {map(range(COUNT), (i) => (
        <g key={i}>
          <path d={`M${cannonX(i) - 2} 64 L${cannonX(i) + 4} 53`} stroke={INK} strokeWidth="4.2" strokeLinecap="round" />
          <path d={`M${cannonX(i) - 2} 64 L${cannonX(i) + 4} 53`} stroke={WOOD} strokeWidth="2.6" strokeLinecap="round" />
          {ribbons && EVENS[i] === 1 && <path d={`M${cannonX(i)} 59 l-3 3 M${cannonX(i)} 59 l-1 4`} stroke={GOLD} strokeWidth="1.2" />}
          <Num x={cannonX(i)} y={79} v={i + 1} />
        </g>
      ))}
    </>
  );
}

/** The volley of the evens: light and smoke over cannons 2, 4, 6, and the pattern 0 1 0 1 0 1 above them. */
function Volley() {
  return (
    <>
      {map(range(COUNT), (i) => (
        <g key={i}>
          {EVENS[i] === 1 && <circle cx={cannonX(i) + 6} cy={50} r={3.4} fill={GOLD} fillOpacity={0.5} stroke={GOLD} strokeWidth="0.8" />}
          {EVENS[i] === 1 && <circle cx={cannonX(i) + 6} cy={50} r={5.6} stroke={GOLD} strokeWidth="0.5" strokeDasharray="1 1" />}
          <Num x={cannonX(i) + 6} y={43} v={EVENS[i]} color={EVENS[i] === 1 ? GOLD : INK} />
        </g>
      ))}
    </>
  );
}

/** Kak Ros's board: the patterns of Z₁ … Z₆ in rows; with `diagonal`, the diagonal is ringed and the flipped row lit under it. */
function Board({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <>
      <rect x={70} y={2} width={46} height={diagonal ? 32 : 27} rx={1.2} fill={WOOD} stroke={INK} strokeWidth="1.1" />
      {flatMap(ROWS, (bits, r) =>
        map(bits, (b, c) => <circle key={`${r}-${c}`} cx={cellX(c)} cy={cellY(r)} r={1.3} fill={b === 1 ? GOLD : "none"} stroke={INK} strokeWidth="0.4" />)
      )}
      {map(range(COUNT), (r) => <Num key={`z${r}`} x={74} y={cellY(r) + 1.2} v={`Z${r + 1}`} size={2.6} />)}
      {diagonal && map(range(COUNT), (k) => <circle key={`d${k}`} cx={cellX(k)} cy={cellY(k)} r={2.1} stroke={TEAL} strokeWidth="0.6" />)}
      {diagonal && map(DIAG, (b, c) => <circle key={`f${c}`} cx={cellX(c)} cy={cellY(COUNT)} r={1.4} fill={b === 1 ? RED : "none"} stroke={RED} strokeWidth="0.5" />)}
    </>
  );
}

export function CarbideCannonsDiagram({ stepNumber }: { stepNumber: number }) {
  return match(stepNumber)
    .with(1, () => <Bank />)
    .with(2, () => <><Bank /><Cannons /></>)
    .with(3, () => <><Bank /><Cannons ribbons /></>)
    .with(4, () => <><Bank /><Cannons ribbons /><Volley /></>)
    .with(5, () => <><Bank /><Cannons ribbons /><Volley /><Board /></>)
    .otherwise(() => <><Bank /><Cannons ribbons /><Board diagonal /></>);
}
