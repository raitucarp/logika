import React from "react";
import { flatMap, includes, map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";

const CORAL = "var(--accent-primary)";
const TEAL = "var(--accent-secondary)";
const GOLD = "var(--accent-gold)";
const tint = (color: string, pct: number) => `color-mix(in srgb, ${color} ${pct}%, transparent)`;
/** The same four threads (members of A) run along both axes. */
const THREADS = [CORAL, GOLD, TEAL, "var(--ink-secondary)"];
const CELLS = flatMap(range(4), (i) => map(range(4), (j) => ({ i, j })));

type CellFill = (i: number, j: number) => string;
const diagonalFill: CellFill = (i, j) => (i === j ? GOLD : tint(GOLD, 10));

/** A 4 × 4 mat at (x, y) with cells of size `c`; rows are first coordinates, columns second. */
function Mat({ x, y, c, fill }: { readonly x: number; readonly y: number; readonly c: number; readonly fill: CellFill }) {
  const matCells = map(CELLS, ({ i, j }) => (
    <rect key={`${i}-${j}`} x={x + j * c} y={y + i * c} width={c - 1.6} height={c - 1.6} rx="1.6" fill={fill(i, j)} stroke="var(--border-strong)" strokeWidth="0.8" />
  ));
  return <>{matCells}</>;
}

function Heads({ x, y, c }: { readonly x: number; readonly y: number; readonly c: number }) {
  const headDots = map(THREADS, (color, k) => (
    <React.Fragment key={k}>
      <circle cx={x - 6} cy={y + k * c + c / 2 - 0.8} r="2.6" fill={color} stroke="none" />
      <circle cx={x + k * c + c / 2 - 0.8} cy={y - 6} r="2.6" fill={color} stroke="none" />
    </React.Fragment>
  ));
  return <>{headDots}</>;
}

const plain: CellFill = () => tint(GOLD, 12);

/** Step 1 · two thread beams carrying the same four colours: the set A on both axes, A × A. */
function ThreadBeams() {
  const threadBeams = map(THREADS, (color, k) => (
    <React.Fragment key={k}>
      <path d={`M22 ${24 + k * 13} H104`} stroke={color} strokeWidth="2" strokeDasharray="5 3" />
      <path d={`M${44 + k * 18} 16 V78`} stroke={color} strokeWidth="2" strokeDasharray="5 3" />
    </React.Fragment>
  ));
  return (
    <>
      <rect x="14" y="10" width="8" height="64" rx="3" fill={tint(GOLD, 25)} stroke={GOLD} />
      <rect x="30" y="8" width="80" height="8" rx="3" fill={tint(GOLD, 25)} stroke={GOLD} />
      {threadBeams}
    </>
  );
}

/** Step 2 · the plain mat: sixteen cells, one for every pair ⟨x, y⟩ in A². */
function PlainMat() {
  return (
    <>
      <Heads x={40} y={14} c={16} />
      <Mat x={40} y={14} c={16} fill={plain} />
    </>
  );
}

/** Step 3 · the gold diagonal: the identity relation ⟨x, x⟩. */
function GoldDiagonal() {
  return (
    <>
      <Heads x={40} y={14} c={16} />
      <Mat x={40} y={14} c={16} fill={diagonalFill} />
    </>
  );
}

const triangleFill: CellFill = (i, j) =>
  match(Math.sign(i - j))
    .with(-1, () => tint(CORAL, 70))
    .with(1, () => tint(TEAL, 70))
    .otherwise(() => tint(GOLD, 30));

/** Step 4 · coral above the diagonal (less than), teal below (greater than). */
function Triangles() {
  return (
    <>
      <Heads x={40} y={14} c={16} />
      <Mat x={40} y={14} c={16} fill={triangleFill} />
      <path d="M40 14 L104 78" stroke={GOLD} strokeWidth="1.4" strokeDasharray="3 2" />
    </>
  );
}

/** Step 5 · three dye pots: an undyed mat (∅), a fully dyed mat (A²), and a free motif. */
function DyePots() {
  const motif = ["0-2", "1-0", "1-3", "2-2", "3-1"];
  const mats: CellFill[] = [
    plain,
    () => tint(CORAL, 70),
    (i, j) => (includes(motif, `${i}-${j}`) ? tint(TEAL, 75) : tint(GOLD, 10)),
  ];
  const dyePots = map(mats, (fill, k) => {
    const potFill = tint(k === 2 ? TEAL : CORAL, k === 0 ? 6 : 30);
    const potStroke = k === 2 ? TEAL : CORAL;
    return (
      <React.Fragment key={k}>
        <Mat x={8 + k * 38} y={12} c={7.5} fill={fill} />
        <path d={`M${12 + k * 38} 52 Q${23 + k * 38} 76 ${34 + k * 38} 52 Z`} fill={potFill} stroke={potStroke} />
        <ellipse cx={23 + k * 38} cy="52" rx="11" ry="3" stroke={GOLD} strokeWidth="1.2" />
      </React.Fragment>
    );
  });
  return <>{dyePots}</>;
}

export function WovenMatDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <ThreadBeams />)
    .with(2, () => <PlainMat />)
    .with(3, () => <GoldDiagonal />)
    .with(4, () => <Triangles />)
    .otherwise(() => <DyePots />);
}
